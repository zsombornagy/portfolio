# Wrangler bundles this configuration with the Worker, outside the public asset directory.
def pirate_worker_config(content, projects, experiments)
  chat = content.fetch('pirate_chat')
  project_fields = %w[name short body url]
  facts = {
    developer: content.fetch('hero').slice('first_name', 'last_name', 'role', 'introduction', 'facts', 'location'),
    experience: content.fetch('experience').fetch('jobs'),
    about: content.fetch('about').slice('introduction', 'background', 'details'),
    contact: content.fetch('contact').slice('availability', 'email', 'links'),
    projects: projects.map { |project| project.slice(*project_fields) },
    ai_experiments: experiments.map { |project| project.slice(*project_fields) }
  }
  chat.slice('starters', 'model', 'instructions', 'greetings', 'max_tokens', 'daily_calls').merge(
    'instructions' => chat.fetch('instructions') + "\n\nPortfolio facts:\n" + JSON.generate(facts),
    'pirates' => content.fetch('island').fetch('pirates').map { |pirate| pirate.fetch('name') }
  )
end
