import { ExternalLink, Github, Globe } from "lucide-react";
import { profile, type Project } from "@/lib/profile";

function ProjectCard({ project }: { project: Project }) {
  const primary = project.url ?? project.repo;
  return (
    <div className="card-hover group bg-dark-900 border border-dark-800 rounded-2xl p-6 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 rounded-lg bg-dark-800">
          {project.url ? (
            <Globe className="w-5 h-5 text-dark-400" />
          ) : (
            <Github className="w-5 h-5 text-dark-400" />
          )}
        </div>
        <div className="flex items-center gap-1">
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
              aria-label={`${project.name} source code`}
            >
              <Github className="w-4 h-4 text-dark-500 group-hover:text-accent transition-colors" />
            </a>
          )}
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
              aria-label={`Open ${project.name}`}
            >
              <ExternalLink className="w-4 h-4 text-dark-500 group-hover:text-accent transition-colors" />
            </a>
          )}
        </div>
      </div>

      <h3 className="text-lg font-semibold text-dark-100 mb-2 group-hover:text-accent transition-colors">
        <a href={primary} target="_blank" rel="noopener noreferrer">
          {project.name}
        </a>
      </h3>

      {project.highlight && (
        <p className="mb-2">
          <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-accent/15 text-accent border border-accent/30">
            {project.highlight}
          </span>
        </p>
      )}

      <p className="text-dark-400 text-sm leading-relaxed mb-4 flex-1">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 text-xs font-medium rounded-full bg-dark-800 text-dark-300 border border-dark-700"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            <span className="gradient-text">Featured Projects</span>
          </h2>
          <p className="text-dark-400 text-lg max-w-2xl mx-auto">
            Agent benchmarks, evaluation courses, and open-source tools.
          </p>
        </div>

        <div className="space-y-14">
          {profile.projectGroups.map((group) => (
            <div key={group.name}>
              <h3 className="text-xl font-semibold text-dark-200 mb-6">
                {group.name}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {group.projects.map((project) => (
                  <ProjectCard key={project.name} project={project} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
