import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Contact } from "./pages/Contact";
import { MobileCard } from "./pages/MobileCard";
import { About, Resources, ServicePage } from "./pages/RealEstate";
import { Workspace } from "./pages/Workspace";
import { serviceCopy } from "./routes";
export function App({ path = "/" }: { path?: string }) {
  if (path === "/card") return <MobileCard />;
  if (path === "/contact" || path === "/connect") return <Contact />;
  if (path === "/intelligence") return <Workspace path="/workspace" />;
  if (
    path === "/workspace" ||
    [
      "/workspace/walkthrough",
      "/workspace/contacts",
      "/workspace/follow-ups",
    ].includes(path)
  )
    return <Workspace path={path} />;
  let content;
  if (path === "/") content = <Home />;
  else if (path === "/about") content = <About />;
  else if (path === "/resources") content = <Resources />;
  else if (serviceCopy[path.slice(1)])
    content = <ServicePage service={path.slice(1)} />;
  else if (path.startsWith("/landing/") && serviceCopy[path.split("/")[2]])
    content = <ServicePage service={path.split("/")[2]} landing />;
  else
    content = (
      <section className="not-found">
        <span className="eyebrow">A DIFFERENT DIRECTION</span>
        <h1>
          Let’s get you
          <br />
          <em>back home.</em>
        </h1>
        <p>The page you’re looking for isn’t here.</p>
        <a className="button steel" href="/">
          Return to Sam’s website
        </a>
      </section>
    );
  return <Layout path={path}>{content}</Layout>;
}
