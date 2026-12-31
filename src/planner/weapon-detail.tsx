import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import { weaponParts, type WeaponPart } from '../build/weapon-parts';
import type { WeaponMod, WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS, type ModSocketId } from '../data/inventory-slots';
import type { WeaponTier } from '../data/weapons';
import { modIconUrl, weaponIconUrl } from './asset-urls';
import {
  MOD_LABELS,
  noModsText,
  partSocketText,
  socketLabel,
  socketOpensText,
  weaponBlockReason,
  weaponSlotName,
  weaponTypeText,
} from './inventory-wording';
import { PICK_WEAPON_ID, socketTileId } from './inventory-ids';
import { WeaponPartDetails } from './mod-details';
import { SlotTile, type TileContent } from './slot-tile';
import { modRarity, tierRarity } from './tile-rarity';
import { WeaponFacts } from './weapon-facts';
import { WeaponStatBars } from './weapon-stat-bars';
import type { StatBearer } from './weapon-stats';

type WeaponDetailProps = {
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  // The weapons the bars are measured against.
  readonly weapons: readonly StatBearer[];
  // Every mod, for those the weapon comes with.
  readonly mods: readonly WeaponMod[];
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onPickWeapon: () => void;
  readonly onPickMod: (socket: ModSocketId) => void;
};

// What the corner of a mod's tile offers: a fitted mod comes off, one the weapon came with stays.
const removeLabel = ({ socket, mod, origin }: WeaponPart): string =>
  origin === 'fitted'
    ? `Remove ${mod.name} from ${socketLabel(socket)}`
    : `${mod.name} cannot be removed`;

// A socket of the weapon as a tile: open and empty or holding a mod, or closed until a higher tier. A
// built-in mod opens no list, since nothing can take its place.
function SocketTile({
  slot,
  socket,
  part,
  opensAt,
  onPick,
  onChange,
}: {
  readonly slot: WeaponSlot;
  readonly socket: ModSocketId;
  readonly part: WeaponPart | undefined;
  readonly opensAt: WeaponTier | null;
  readonly onPick: () => void;
  readonly onChange: WeaponDetailProps['onChange'];
}): JSX.Element {
  const name = part === undefined ? socketLabel(socket) : partSocketText(part);
  let content: TileContent;
  let label: string;
  if (opensAt !== null) {
    content = { kind: 'locked' };
    label = `${name}: ${socketOpensText(opensAt)}`;
  } else if (part === undefined) {
    content = { kind: 'empty' };
    label = `${name}: empty`;
  } else {
    content = {
      kind: 'filled',
      picture: modIconUrl(part.mod.id),
      rarity: modRarity(part.mod),
      badge: '',
    };
    label = `${name}: ${part.mod.name}`;
  }
  return (
    <li className="inv-socket">
      <SlotTile
        id={socketTileId(socket)}
        label={label}
        content={content}
        popup={part === undefined ? undefined : () => <WeaponPartDetails part={part} />}
        onOpen={part?.origin === 'built-in' ? null : onPick}
        remove={
          part === undefined
            ? undefined
            : {
                label: removeLabel(part),
                run:
                  part.origin === 'fitted'
                    ? () => {
                        onChange((draft) => {
                          draft.removeMod(slot, socket);
                        });
                      }
                    : null,
              }
        }
      />
      <span className="inv-socket-name">{opensAt === null ? name : socketOpensText(opensAt)}</span>
    </li>
  );
}

// The selected weapon slot: the weapon's picture, name, class and tiers, and its mod sockets as tiles,
// or why a secondary weapon is closed.
export function WeaponDetail({
  build,
  slot,
  weapons,
  mods,
  onChange,
  onPickWeapon,
  onPickMod,
}: WeaponDetailProps): JSX.Element {
  const equipped = build.weapon(slot);
  const slotName = weaponSlotName(slot, build);
  if (equipped === null) {
    const lock = build.secondHandLock(slot);
    return (
      <section id="inv-detail" className="inv-detail" aria-label={`${slotName} detail`}>
        <h3 className="inv-detail-slot">{slotName}</h3>
        {lock === null ? (
          <>
            <p className="hint">This slot is empty.</p>
            <button id={PICK_WEAPON_ID} type="button" onClick={onPickWeapon}>
              Pick a weapon
            </button>
          </>
        ) : (
          <p className="hint">{weaponBlockReason(lock, build)}</p>
        )}
      </section>
    );
  }
  const { weapon, tier } = equipped;
  const parts = weaponParts(equipped, mods);
  // The open sockets, those a higher tier opens and those of a built-in mod. Any other socket the weapon
  // lacks is left out.
  const open = new Set(build.modSockets(slot).map((socket) => socket.id));
  const sockets = MOD_SOCKETS.flatMap((socket) => {
    const opensAt = build.modSocketOpensAt(slot, socket);
    const part = parts.find((found) => found.socket === socket);
    return open.has(socket) || opensAt !== null || part !== undefined
      ? [{ socket, opensAt, part }]
      : [];
  });
  return (
    <section id="inv-detail" className="inv-detail" aria-label={`${slotName} detail`}>
      <h3 className="inv-detail-slot">{slotName}</h3>
      <div className="inv-detail-hero">
        <img src={weaponIconUrl(weapon.id)} alt="" width="320" height="160" />
        <div className="inv-detail-title">
          <h4 className={`inv-detail-name ${tierRarity(tier)}`}>{weapon.name}</h4>
          <p className="inv-detail-class">{weaponTypeText(weapon)}</p>
          <WeaponStatBars weapon={weapon} weapons={weapons} />
          <div className="inv-detail-actions">
            <button id={PICK_WEAPON_ID} type="button" onClick={onPickWeapon}>
              Change weapon
            </button>
          </div>
        </div>
      </div>
      <WeaponFacts weapon={weapon} />
      <h4 className="inv-detail-head">Mods</h4>
      {sockets.length > 0 && (
        <ul className="inv-sockets">
          {sockets.map(({ socket, opensAt, part }) => (
            <SocketTile
              key={socket}
              slot={slot}
              socket={socket}
              part={part}
              opensAt={opensAt}
              onPick={() => {
                onPickMod(socket);
              }}
              onChange={onChange}
            />
          ))}
        </ul>
      )}
      {sockets.every(({ part }) => part?.origin === 'built-in') && (
        <p className="hint">{noModsText(parts)}</p>
      )}
      {parts.length > 0 && (
        <>
          <h4 className="inv-detail-head">{MOD_LABELS.fitted}</h4>
          <div className="inv-fitted">
            {parts.map((part) => (
              <WeaponPartDetails key={`${part.socket}-${part.mod.id}-${tier}`} part={part} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
