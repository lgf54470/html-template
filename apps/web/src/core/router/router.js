export function createRouter({ routes, outlet, context, notFound }) {
  let active;
  let activePath;
  let navigation = 0;

  async function navigate(path, replace = false) {
    const match = routes.find((route) => route.path === path) ?? notFound;
    const currentNavigation = ++navigation;
    if (replace) history.replaceState({}, '', path);
    else if (location.pathname !== path) history.pushState({}, '', path);
    if (active?.unmount) active.unmount();
    outlet.replaceChildren();
    activePath = match.path ?? path;
    const loaded = await match.load();
    if (currentNavigation !== navigation) return;
    active = loaded;
    await loaded.mount(outlet, { ...context, path: match.path ?? path });
  }

  const onPopState = () => navigate(location.pathname, true);
  addEventListener('popstate', onPopState);
  return {
    start: () => navigate(activePath ?? (routes.some((route) => route.path === location.pathname) ? location.pathname : '/')),
    navigate,
    destroy: () => {
      navigation += 1;
      active?.unmount?.();
      removeEventListener('popstate', onPopState);
    },
  };
}
