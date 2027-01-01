import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { createGameCatalog } from '../catalog/game-catalog';
import type { WeaponId } from '../data/weapons';
import { EquippedWeaponCard, PerkCard, QuickhackCard, WeaponCard } from './popup-cards';

const catalog = createGameCatalog();
const { inventory } = catalog;
const slot = inventory.weaponSlot('weapon-1');

describe('popup cards', () => {
  it('shows a weapon with its class and a bar for each of its main numbers, and no tier', () => {
    const build = new Build(catalog);
    build.equipWeapon(slot, inventory.weapon('catahoula'));

    const { container } = render(
      <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />,
    );

    const bars = [...container.querySelectorAll('.pop-bars li')].map((row) => row.textContent);
    expect(screen.getByRole('heading', { name: 'Catahoula' })).toBeInTheDocument();
    expect(container.querySelector('.pop-kind')?.textContent).not.toMatch(/T\d/);
    expect(container.querySelector('.pop-kind')).toHaveTextContent(/Iconic version of HA-4 Grit$/);
    expect(bars).toEqual([
      'Damage per hit61',
      'Attacks per second5',
      'Reload1.5 s',
      'Effective range24',
      'Handling6.2',
      'Headshot damage+150%',
      'Armor penetration+75%',
      'Dismemberment+100%',
    ]);
    expect(screen.getByRole('list', { name: 'Iconic mod' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Intrinsic mod' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Characteristics' })).toBeNull();
  });

  it('puts what the iconic mod gives at all times among the bars, each with its icon, and keeps the text', () => {
    const build = new Build(catalog);
    build.equipWeapon(slot, inventory.weapon('cut-o-matic-x-mod2'));

    const { container } = render(
      <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />,
    );

    const rows = [...container.querySelectorAll('.pop-bars li')];
    expect(rows.map((row) => row.textContent)).toEqual([
      'Damage per hit191',
      'Attacks per second1.4',
      'Stamina cost9.6',
      'Headshot damage+50%',
      'Armor penetration+50%',
      'Bleed chance20%',
      'Burn chance30%',
    ]);
    expect(rows.map((row) => row.firstElementChild?.getAttribute('class'))).toEqual(
      rows.map(() => 'stat-icon'),
    );
    expect(screen.getByRole('list', { name: 'Iconic mod' })).toHaveTextContent(
      'Headshot Damage Multiplier +50%.',
    );
  });

  it('shows what a throw costs and how long the knife takes to return, but not its weight', () => {
    const build = new Build(catalog);
    build.equipWeapon(slot, inventory.weapon('fang'));

    const { container } = render(
      <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />,
    );

    const bars = [...container.querySelectorAll('.pop-bars li')].map((row) => row.textContent);
    expect(bars).toEqual([
      'Damage per hit138',
      'Attacks per second3.1',
      'Effective range26',
      'Stamina cost4.8',
      'Return time4.9 s',
      'Headshot damage+50%',
      'Bleed chance30%',
    ]);
  });

  it('shows how many targets a Smart weapon locks on to, from the hip and while aiming', () => {
    const weapon = inventory.weapon('genjiroh');

    const { container } = render(
      <WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />,
    );

    const bars = [...container.querySelectorAll('.pop-bars li')].map((row) => row.textContent);
    expect(bars).toEqual(expect.arrayContaining(['Hip fire targets4', 'Aiming targets4']));
  });

  it.each<[WeaponId, string[]]>([
    ['m251s-ajax', ['Scope', 'Muzzle', '2 mod slots']],
    ['nekomata', ['Sniper scope', '2 mod slots']],
    ['coronation', ['4 mod slots']],
  ])('says which mods %s can hold', (id, takes) => {
    const weapon = inventory.weapon(id);

    render(<WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />);

    const marks = within(screen.getByRole('list', { name: 'Takes' })).getAllByRole('listitem');
    expect(marks.map((mark) => mark.textContent)).toEqual(takes);
  });

  it('says that a weapon takes no mods', () => {
    const weapon = inventory.weapon('guts');

    render(<WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />);

    expect(screen.getByText('Takes no mods')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Takes' })).toBeNull();
    expect(screen.queryByRole('list', { name: 'Fitted mods' })).toBeNull();
  });

  it('names the scope built into a weapon, without an effect', () => {
    const weapon = inventory.weapon('the-headsman');

    render(<WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />);

    expect(screen.getByText('Takes no other mods')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Fitted mods' })).toHaveTextContent(
      /^Scope \u00b7 Built inKanetsugu$/,
    );
  });

  it('sizes each bar against the highest value any weapon has', () => {
    const build = new Build(catalog);
    build.equipWeapon(slot, inventory.weapon('catahoula'));
    const highestDamage = Math.max(...inventory.weapons.map((weapon) => weapon.damagePerHit));

    const { container } = render(
      <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />,
    );

    const damageBar = container.querySelector<HTMLElement>('.pop-bars li .pop-bar span');
    expect(damageBar?.style.width).toBe(`${String((100 * 61) / highestDamage)}%`);
  });

  it('shows a fitted mod with the numbers of the tier the weapon takes it at alone', () => {
    const build = new Build(catalog);
    build.equipWeapon(slot, inventory.weapon('m251s-ajax'));
    build.fitMod(slot, 'scope', inventory.mod('jue'));

    render(<EquippedWeaponCard catalog={catalog} build={build} slot={slot} />);

    const fitted = screen.getByRole('list', { name: 'Fitted mods' });
    expect(within(fitted).getByText('Scope')).toBeInTheDocument();
    expect(fitted).toHaveTextContent('Jue Tier 5');
    expect(fitted).toHaveTextContent('Zoom +1.3Effective range +60%Aim-down-sights time -10%');
    expect(fitted).not.toHaveTextContent('+1.1');
  });

  it('shows a slotted quickhack at its tier with its RAM cost at every tier', () => {
    const ping = inventory.quickhack('ping');

    render(<QuickhackCard slotted={{ quickhack: ping, tier: '3', ram: 5 }} />);

    expect(screen.getByRole('heading', { name: 'Ping' })).toBeInTheDocument();
    expect(screen.getByText('Effects at T3')).toBeInTheDocument();
    expect(
      screen.getByText('RAM by tier: T1 4 · T2 4 · T3 5 · T4 5 · T5 7 · Iconic 4'),
    ).toBeVisible();
  });

  it('shows a perk with its level and what it does', () => {
    const build = new Build(catalog);
    const perk = catalog.perk('rip-and-tear');

    const { container } = render(<PerkCard perk={perk} build={build} catalog={catalog} />);

    expect(screen.getByRole('heading', { name: perk.name })).toBeInTheDocument();
    expect(screen.getByText(`Level 0/${String(perk.levels)}`)).toBeInTheDocument();
    expect(container.querySelector('.info-text')?.textContent).toBe(
      perk.description
        .flatMap((fact) => (typeof fact === 'string' ? [fact] : [fact.text, ...fact.points]))
        .join(''),
    );
  });

  it('lists what each level of a perk gives, the effects of a level as points under it', () => {
    const build = new Build(catalog);

    render(<PerkCard perk={catalog.perk('deadeye')} build={build} catalog={catalog} />);

    const [first, second, third] = [...screen.getByRole('list', { name: 'What it does' }).children];
    expect(first).toHaveTextContent(/^Level 1: \+10% headshot and weak spot damage\.$/);
    expect(second).toHaveTextContent(/^Level 2: -25% Stamina cost for shooting\.$/);
    expect(third).toHaveTextContent(/^Level 3: unlocks Deadeye mode/);
    expect([...(third?.querySelectorAll('li') ?? [])].map((point) => point.textContent)).toEqual([
      '+20% headshot damage',
      '+20% weak spot damage',
      'No bullet spread',
    ]);
  });

  it('writes a perk of one line with points without a bullet of its own', () => {
    const build = new Build(catalog);
    const perk = catalog.perk('dont-stop-me-now');

    const { container } = render(<PerkCard perk={perk} build={build} catalog={catalog} />);

    const text = container.querySelector('.info-text');
    expect(screen.queryByRole('list', { name: 'What it does' })).toBeNull();
    expect(text?.firstChild?.textContent).toBe('When below ');
    expect([...(text?.querySelectorAll('li') ?? [])].map((point) => point.textContent)).toEqual([
      '+15% Mitigation Chance',
      '+5% Mitigation Strength',
    ]);
  });

  it('stresses the numbers of a perk with their sign and percent sign', () => {
    const build = new Build(catalog);
    const perk = catalog.perk('dont-stop-me-now');

    const { container } = render(<PerkCard perk={perk} build={build} catalog={catalog} />);

    const stressed = [...container.querySelectorAll('.info-text .effect-value')];
    expect(stressed.map((number) => number.textContent)).toEqual(['33%', '+15%', '+5%']);
  });
});
