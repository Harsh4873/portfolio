import { projects, teamProjects } from '../content';

export default function ProjectGallery() {
  return (
    <>
      <div className="project-grid">
        {projects.map((project) => (
          <article className="project" key={project.title}>
            <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" width={1600} height={1000} />
            <h3><a href={project.href} target="_blank" rel="noreferrer">{project.title}</a></h3>
            <p>{project.summary}</p>
            <p className="project-detail">{project.detail}</p>
            <p className="project-tools">{project.tools.join(', ')}</p>
          </article>
        ))}
      </div>
      <p className="project-note">
        I also keep a few small apps for my own use, including a to-do list, a gym log, and a degree planner. They are on the <a href="/apps/">apps page</a>.
      </p>
      <h3 className="team-heading">With a team</h3>
      <ul className="team-list">
        {teamProjects.map((project) => (
          <li key={project.title}>
            <div>
              <h4>{project.link ? <a href={project.link} target="_blank" rel="noreferrer">{project.title}</a> : project.title}</h4>
              <p>{project.kicker}</p>
            </div>
            <div>
              <p>{project.summary}</p>
              <p className="project-tools">{project.tools.join(', ')}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
