import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { SKILLS, type SkillData, type SkillReward } from '../data/skills';
import { Stepper } from './stepper';
import { StressedText } from './stressed-text';

type SkillsPanelProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

const SKILL_LIST: readonly SkillData[] = SKILLS;

// The most the skills give of one reward, every skill at its top.
const mostOf = (amount: (reward: SkillReward) => number | undefined): number =>
  SKILL_LIST.flatMap((skill) => skill.rewards).reduce(
    (total, reward) => total + (amount(reward) ?? 0),
    0,
  );

function SkillRow({
  skill,
  attributeName,
  build,
  onChange,
}: {
  readonly skill: SkillData;
  readonly attributeName: string;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const level = build.skill(skill.id);
  const setLevel = (next: number): void => {
    onChange((draft) => {
      draft.setSkill(skill.id, next);
    });
  };
  return (
    <li className={`skill${expanded ? ' expanded' : ''}`}>
      <div className="skill-row">
        <button
          type="button"
          className="skill-name"
          aria-expanded={expanded}
          aria-controls={`skill-rewards-${skill.id}`}
          onClick={() => {
            setExpanded(!expanded);
          }}
        >
          <span className="skill-caret" aria-hidden="true">
            {expanded ? '▾' : '▸'}
          </span>
          {skill.name}
          <small>{attributeName}</small>
        </button>
        <Stepper
          name={`${skill.name} level`}
          value={level}
          canLower={build.canLowerSkill(skill.id)}
          canRaise={build.canRaiseSkill(skill.id)}
          onLower={() => {
            setLevel(level - 1);
          }}
          onRaise={() => {
            setLevel(level + 1);
          }}
        />
        <ol className="skill-track" aria-label={`${skill.name} rewards`}>
          {skill.rewards.map((reward) => (
            <li key={reward.level}>
              <button
                type="button"
                className={`skill-segment${reward.level <= level ? ' reached' : ''}${
                  reward.perkPoints !== undefined || reward.capacity !== undefined ? ' counted' : ''
                }`}
                aria-label={`${skill.name} ${reward.level}: ${reward.text}`}
                title={`Level ${reward.level}: ${reward.text}`}
                onClick={() => {
                  setLevel(reward.level);
                }}
              />
            </li>
          ))}
        </ol>
      </div>
      {expanded && (
        <ol id={`skill-rewards-${skill.id}`} className="skill-rewards">
          {skill.rewards.map((reward) => (
            <li key={reward.level} className={reward.level <= level ? 'reached' : undefined}>
              <b>{reward.level}</b>{' '}
              <span>
                <StressedText text={reward.text} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

// The five skills with their levels and rewards, and what they add to the build's budgets.
export function SkillsPanel({ catalog, build, onChange }: SkillsPanelProps): JSX.Element {
  const perkPoints = build.perkPointSources().skills;
  const capacity = build.capacitySources().engineer;
  return (
    <section className="skills" aria-label="Skills">
      <div className="skills-head">
        <div className="skill-card">
          <span className="skill-card-value">+{perkPoints}</span>
          <span className="skill-card-label">
            perk points <small>of {mostOf((reward) => reward.perkPoints)}</small>
          </span>
          <span className="skill-card-note">
            One at level 15 and one at level 35 of every skill
          </span>
        </div>
        <div className="skill-card">
          <span className="skill-card-value">+{capacity}</span>
          <span className="skill-card-label">
            cyberware capacity <small>of {mostOf((reward) => reward.capacity)}</small>
          </span>
          <span className="skill-card-note">Engineer: 5 at level 10 and 10 at level 30</span>
        </div>
        <button
          type="button"
          className="skills-max"
          onClick={() => {
            onChange((draft) => {
              draft.maxSkills();
            });
          }}
        >
          Max all
        </button>
      </div>
      <p className="hint">
        A skill levels up as you play. Pick a reward on a skill&apos;s bar to set the skill to its
        level, open a skill to read every reward.
      </p>
      <ul className="skill-list">
        {SKILL_LIST.map((skill) => (
          <SkillRow
            key={skill.id}
            skill={skill}
            attributeName={catalog.tree(skill.attribute).name}
            build={build}
            onChange={onChange}
          />
        ))}
      </ul>
    </section>
  );
}
