import type { JSX } from 'react';
import type { Build } from '../build/build';
import { LIFEPATHS, type Lifepath, type LifepathId } from '../data/lifepaths';
import { lifepathImageUrl } from './asset-urls';
import { usePopup } from './popup';

type LifepathPickerProps = {
  readonly lifepath: LifepathId | null;
  readonly onChange: (change: (draft: Build) => void) => void;
};

function LifepathCard({ lifepath }: { readonly lifepath: Lifepath }): JSX.Element {
  return (
    <div className="pop-lifepath">
      <img src={lifepathImageUrl(lifepath.id)} alt="" />
      <div>
        <h4>{lifepath.name}</h4>
        <p>{lifepath.start}</p>
        <p>
          Side job: <b>{lifepath.sideJob}</b>
        </p>
        <p className="pop-lifepath-note">
          Decides how the story starts and adds its own dialogue options. It changes no attribute,
          perk or stat.
        </p>
      </div>
    </div>
  );
}

// One lifepath: a click chooses it, and a click on the chosen one leaves the build without.
function LifepathButton({
  lifepath,
  chosen,
  onChange,
}: {
  readonly lifepath: Lifepath;
  readonly chosen: boolean;
  readonly onChange: LifepathPickerProps['onChange'];
}): JSX.Element {
  const { trigger, popup } = usePopup(() => <LifepathCard lifepath={lifepath} />, 'below');
  return (
    <>
      <button
        {...trigger}
        type="button"
        className="lifepath"
        aria-pressed={chosen}
        // The click chooses, so a tap on a touch screen does that alone.
        onClick={() => {
          onChange((draft) => {
            draft.chooseLifepath(chosen ? null : lifepath.id);
          });
        }}
      >
        <img src={lifepathImageUrl(lifepath.id)} alt="" />
        <span>{lifepath.name}</span>
      </button>
      {popup}
    </>
  );
}

// The three lifepaths as the game's own pictures, the chosen one in colour.
export function LifepathPicker({ lifepath, onChange }: LifepathPickerProps): JSX.Element {
  return (
    <div className="lifepaths" role="group" aria-label="Lifepath">
      <span className="field-label" aria-hidden="true">
        Lifepath
      </span>
      <div className="lifepath-choices">
        {LIFEPATHS.map((each) => (
          <LifepathButton
            key={each.id}
            lifepath={each}
            chosen={each.id === lifepath}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}
