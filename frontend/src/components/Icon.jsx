// Grey line icon from public/icons that takes the text colour (teal when a link is active).
//   <Icon name="home" />            -> public/icons/home.svg
//   <Icon name="chevrons-up-down" small />
export default function Icon({ name, small = false }) {
  return (
    <span
      className={small ? "icon icon-sm" : "icon"}
      style={{ "--icon": `url(/icons/${name}.svg)` }}
      aria-hidden="true"
    />
  );
}
