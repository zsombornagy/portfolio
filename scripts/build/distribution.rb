require 'fileutils'

require 'json'

def prepare_distribution(root, worker_config)
  File.write(File.join(root, 'worker/pirate-config.json'), JSON.pretty_generate(worker_config))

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
  output
end
