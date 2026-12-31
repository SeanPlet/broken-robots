import type { ReactNode } from "react";

/** What a game needs to run: only what has been settled or measured. */
export interface Requirement {
  part: string;
  needs: ReactNode;
}

export function SystemRequirements({
  requirements,
  note,
}: {
  requirements: readonly Requirement[];
  note?: ReactNode;
}) {
  return (
    <div className="requirements">
      <dl>
        {requirements.map((item) => (
          <div key={item.part}>
            <dt>{item.part}</dt>
            <dd>{item.needs}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="requirements-note">{note}</p>}
    </div>
  );
}
