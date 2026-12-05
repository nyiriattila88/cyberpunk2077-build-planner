import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS, type ModSocketId } from '../data/inventory-slots';
import type { WeaponTier } from '../data/weapons';
import { modIconUrl, weaponIconUrl } from './asset-urls';
import {
  MOD_LABELS,
  socketLabel,
  socketOpensText,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';
import { PICK_WEAPON_ID, socketTileId } from './inventory-ids';
import { ModDetails } from './mod-details';
import { SlotTile, type TileContent } from './slot-tile';
import { TierChips } from './tier-chips';
import { tierRarity } from './tile-rarity';

type WeaponDetailProps = {
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onPickWeapon: () => void;
  readonly onPickMod: (socket: ModSocketId) => void;
};

// A socket of the weapon as a tile: open and empty or holding a mod, or closed until a higher tier.
function SocketTile({
  build,
  slot,
  socket,
  opensAt,
  onPick,
  onChange,
}: {
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly socket: ModSocketId;
  readonly opensAt: WeaponTier | null;
  readonly onPick: () => void;
  readonly onChange: WeaponDetailProps['onChange'];
}): JSX.Element {
  const mod = build.weapon(slot)?.mods[socket];
  const name = socketLabel(socket);
  let content: TileContent;
  let label: string;
  if (opensAt !== null) {
    content = { kind: 'locked' };
    label = `${name}: ${socketOpensText(opensAt)}`;
  } else if (mod === undefined) {
    content = { kind: 'empty' };
    label = `${name}: empty`;
  } else {
    content = {
      kind: 'filled',
      picture: modIconUrl(mod.id),
      rarity: mod.iconic ? 'legendary' : tierRarity(mod.minTier ?? '5'),
      badge: '',
    };
    label = `${name}: ${mod.name}`;
  }
  return (
    <li className="inv-socket">
      <SlotTile
        id={socketTileId(socket)}
        label={label}
        content={content}
        title={mod === undefined ? undefined : `${mod.name}: ${mod.effect}`}
        onOpen={onPick}
        remove={
          mod === undefined
            ? undefined
            : {
                label: `Remove ${mod.name} from ${name}`,
                run: () => {
                  onChange((draft) => {
                    draft.removeMod(slot, socket);
                  });
                },
              }
        }
      />
      <span className="inv-socket-name">{opensAt === null ? name : socketOpensText(opensAt)}</span>
    </li>
  );
}

// The selected weapon slot: the weapon's picture, name, class and tiers, and its mod sockets as tiles.
export function WeaponDetail({
  build,
  slot,
  onChange,
  onPickWeapon,
  onPickMod,
}: WeaponDetailProps): JSX.Element {
  const equipped = build.weapon(slot);
  const slotName = weaponSlotName(slot);
  if (equipped === null) {
    return (
      <section id="inv-detail" className="inv-detail" aria-label={`${slotName} detail`}>
        <h3 className="inv-detail-slot">{slotName}</h3>
        <p className="hint">This slot is empty.</p>
        <button id={PICK_WEAPON_ID} type="button" onClick={onPickWeapon}>
          Pick a weapon
        </button>
      </section>
    );
  }
  const { weapon, tier } = equipped;
  // The open sockets and those a higher tier opens. A socket no tier of the weapon has is left out.
  const open = new Set(build.modSockets(slot).map((socket) => socket.id));
  const sockets = MOD_SOCKETS.flatMap((socket) => {
    const opensAt = build.modSocketOpensAt(slot, socket);
    return open.has(socket) || opensAt !== null ? [{ socket, opensAt }] : [];
  });
  const fitted = MOD_SOCKETS.flatMap((socket) => {
    const mod = equipped.mods[socket];
    return mod === undefined ? [] : [mod];
  });
  return (
    <section id="inv-detail" className="inv-detail" aria-label={`${slotName} detail`}>
      <h3 className="inv-detail-slot">{slotName}</h3>
      <div className="inv-detail-hero">
        <img src={weaponIconUrl(weapon.id)} alt="" width="320" height="160" />
        <div className="inv-detail-title">
          <h4 className={`inv-detail-name ${tierRarity(tier)}`}>{weapon.name}</h4>
          <p className="inv-detail-class">
            {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
            {weapon.iconic && ' · Iconic'}
          </p>
          <TierChips
            name={weapon.name}
            tiers={weapon.tierList}
            current={tier}
            label={weaponTierLabel}
            canSet={(next) => build.canSetWeaponTier(slot, next)}
            onSet={(next) => {
              onChange((draft) => {
                draft.setWeaponTier(slot, next);
              });
            }}
          />
          {weapon.effect !== null && <p className="inv-detail-effect">{weapon.effect}</p>}
          <dl className="inv-detail-stats">
            <div>
              <dt>Damage per hit</dt>
              <dd>{weapon.damagePerHit}</dd>
            </div>
            <div>
              <dt>Attacks per second</dt>
              <dd>{weapon.attacksPerSecond}</dd>
            </div>
            {weapon.magazineSize !== null && (
              <div>
                <dt>Magazine</dt>
                <dd>{weapon.magazineSize}</dd>
              </div>
            )}
            {weapon.reloadSeconds !== null && (
              <div>
                <dt>Reload</dt>
                <dd>{weapon.reloadSeconds} s</dd>
              </div>
            )}
          </dl>
          <div className="inv-detail-actions">
            <button id={PICK_WEAPON_ID} type="button" onClick={onPickWeapon}>
              Change weapon
            </button>
          </div>
        </div>
      </div>
      <h4 className="inv-detail-head">Mods</h4>
      {sockets.length > 0 ? (
        <ul className="inv-sockets">
          {sockets.map(({ socket, opensAt }) => (
            <SocketTile
              key={socket}
              build={build}
              slot={slot}
              socket={socket}
              opensAt={opensAt}
              onPick={() => {
                onPickMod(socket);
              }}
              onChange={onChange}
            />
          ))}
        </ul>
      ) : (
        <p className="hint">This weapon takes no mods.</p>
      )}
      {fitted.length > 0 && (
        <>
          <h4 className="inv-detail-head">{MOD_LABELS.fitted}</h4>
          <div className="inv-fitted">
            {fitted.map((mod, index) => (
              <ModDetails
                key={`${String(index)}-${mod.id}-${tier}`}
                mod={mod}
                weaponTop={build.modTier(slot, mod)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
