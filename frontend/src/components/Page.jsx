import { Link } from "react-router";
import Icon from "./Icon.jsx";

// Every page after login is wrapped in <Page>. It draws the breadcrumb bar
// (home icon > crumbs...) and the content area, and sets the browser tab title.
//
//   <Page title="Transfers" crumbs={["Workspace", "Transfers"]}>
//     ...page content...
//   </Page>
//
// The last crumb is the current page.
export default function Page({ title, crumbs = [], children }) {
  return (
    <>
      <title>{`${title} · Company`}</title>

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/" className="crumb-home" aria-label="Home">
              <Icon name="home" />
            </Link>
          </li>
          {crumbs.map((crumb, i) => (
            <li key={crumb} aria-current={i === crumbs.length - 1 ? "page" : undefined}>
              {crumb}
            </li>
          ))}
        </ol>
      </nav>

      <main className="content">{children}</main>
    </>
  );
}
