import { coursework, manuscript, profile, researchCode, researchStudies } from '../content';

export default function ResearchExplorer() {
  return (
    <>
      <p className="research-intro">{profile.researchLead} <a href={profile.labHref} target="_blank" rel="noreferrer">Lab website</a></p>
      <article className="manuscript">
        <h3>{manuscript.status}</h3>
        <p>{manuscript.authors} {manuscript.title} <a href={manuscript.link.href} target="_blank" rel="noreferrer">{manuscript.link.label}</a></p>
      </article>
      <div className="research-studies">
        {researchStudies.map(study => (
          <article key={study.heading}>
            <h3>{study.heading}</h3>
            <p>{study.copy}</p>
          </article>
        ))}
      </div>
      <details className="detail-panel">
        <summary>Software and methods</summary>
        <ul className="research-code">
          {researchCode.map((item) => (
            <li key={item.name}>
              <a href={item.href} target="_blank" rel="noreferrer">{item.name}</a>
              <p>{item.copy}{item.source && <> Source: <a href={item.source.href} target="_blank" rel="noreferrer">{item.source.label}</a>.</>}</p>
            </li>
          ))}
        </ul>
      </details>
      <div className="coursework">
        <h3>Graduate coursework</h3>
        <ul>{coursework.map(course => <li key={course.code}>{course.title} <span>{course.code}, {course.term}</span></li>)}</ul>
      </div>
    </>
  );
}
