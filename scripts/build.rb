# Build the deployable index.html from portfolio.yml using the Ruby standard library.
require 'cgi'
require 'date'
require 'erb'
require 'fileutils'
require 'json'
require 'tempfile'
require 'yaml'

def h(value)
  raise KeyError, 'Missing text in portfolio.yml' if value.nil?
  CGI.escapeHTML(value.to_s)
end

root = File.expand_path('..', __dir__)
abort 'Usage: ruby scripts/build.rb [--dist]' unless ARGV.empty? || ARGV == ['--dist']
content = YAML.safe_load(File.read(File.join(root, 'portfolio.yml'), encoding: 'UTF-8'))
site, hero, work, experience, about, contact, theme, gallery, island =
  %w[site hero work experience about contact theme gallery island].map { |key| content.fetch(key) }
chat = content.fetch('pirate_chat')
daily_calls = chat.fetch('daily_calls')
abort 'pirate_chat.daily_calls must be a nonnegative integer' unless daily_calls.is_a?(Integer) && daily_calls >= 0
greetings = chat.fetch('greetings')
unless greetings.is_a?(Array) && !greetings.empty? && greetings.all? { |line| line.is_a?(String) && !line.strip.empty? }
  abort 'portfolio.yml: pirate_chat.greetings must contain at least one greeting, each a non-empty string'
end

projects = content.fetch('projects').map.with_index(1) do |project, index|
  %w[name label short role body tags images].each { |key| project.fetch(key) }
  project.fetch('images').each do |image|
    image.fetch('src')
    image.fetch('alt')
  end
  if project.key?('catalog')
    catalog = content.fetch('catalogs').fetch(project.fetch('catalog'))
    project.merge('url' => catalog.fetch('url'), 'link_label' => catalog.fetch('label'))
  else
    project.fetch('url')
    project
  end
rescue KeyError => error
  abort "portfolio.yml, project #{index} (#{project['name']}): #{error.message}"
end
# A literal '<' inside an HTML script element could terminate the data block.
runtime_data = JSON.pretty_generate(
  projects: projects, work: work, island: island, gallery: gallery,
  chat: chat.slice('greetings', 'player', 'waiting', 'unavailable', 'busy', 'daily_limit', 'verifying', 'verification_failed', 'preview', 'character_ms'),
  project_dialog: content.fetch('project_dialog')
).gsub('<') { '\u003c' }

template = File.read(File.join(root, 'templates/index.html.erb'), encoding: 'UTF-8')
page = ERB.new(template, trim_mode: '-').result(binding)
output = root
if ARGV == ['--dist']
  # Wrangler bundles the model instructions with the Worker, outside the public asset directory.
  config = chat.slice('model', 'instructions', 'greetings', 'max_tokens', 'daily_calls').merge('pirates' => island.fetch('pirates').map { |p| p.fetch('name') })
  portfolio_facts = {
    developer: hero.slice('first_name', 'last_name', 'role', 'introduction', 'facts', 'location'),
    experience: experience.fetch('jobs'),
    about: about.slice('introduction', 'background', 'details'),
    contact: contact.slice('availability', 'email', 'links'),
    projects: projects.map do |project|
      project.slice('name', 'short', 'role', 'body', 'tags', 'url')
    end
  }

  config['instructions'] += "\n\nPortfolio facts:\n" + JSON.generate(portfolio_facts)
  File.write(File.join(root, 'worker/pirate-config.json'), JSON.pretty_generate(config))
  output = File.join(root, 'dist')
  FileUtils.rm_rf(output)
  FileUtils.mkdir_p(output)
  Dir.glob(['assets/**/*', 'styles/**/*.css', 'scripts/**/*.js'], base: root).each do |path|
    source = File.join(root, path)
    next unless File.file?(source)
    target = File.join(output, path)
    FileUtils.mkdir_p(File.dirname(target))
    FileUtils.cp(source, target)
  end
end
# A failed rebuild leaves the previously published page intact.
Tempfile.create(['.portfolio-', '.html'], output) do |file|
  file.write(page)
  file.close
  File.chmod(0644, file.path)
  File.rename(file.path, File.join(output, 'index.html'))
end
