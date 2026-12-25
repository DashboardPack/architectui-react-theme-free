import { Fragment, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { setEnableMobileMenu } from '../../reducers/ThemeOptions';
import { UpgradeNav, MainNav, ComponentsNav, FormsNav, WidgetsNav, ChartsNav } from './NavItems';

const SubMenu = ({ item, toggleMobileSidebar }) => {
  const location = useLocation();
  const hasSubmenu = item.content && item.content.length > 0;
  const hasActiveChild = hasSubmenu && item.content.some((child) => child.to === location.pathname);

  // The group of the current page starts open, and opens when you get there by
  // another link. Setting state during render is React's pattern for this.
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(hasActiveChild);
  const [prevActiveChild, setPrevActiveChild] = useState(hasActiveChild);
  if (hasActiveChild !== prevActiveChild) {
    setPrevActiveChild(hasActiveChild);
    if (hasActiveChild) setIsSubMenuOpen(true);
  }

  const toggleSubMenu = (e) => {
    if (!item.to || item.content) {
      e.preventDefault();
      e.stopPropagation();
      setIsSubMenuOpen(!isSubMenuOpen);
    } else if (item.to && !item.external) {
      toggleMobileSidebar();
    }
  };

  // Determine if the parent or any child is active
  const isActive = location.pathname === item.to || hasActiveChild;

  const LinkComponent = item.external ? 'a' : Link;
  const linkProps = item.external
    ? { href: item.to, target: '_blank', rel: 'noopener noreferrer' }
    : { to: item.to || '#' };

  return (
    <li className={`metismenu-item ${isActive ? 'active' : ''}`}>
      <LinkComponent
        {...linkProps}
        className={`metismenu-link ${isActive ? 'active' : ''}`}
        onClick={toggleSubMenu}
        aria-expanded={hasSubmenu ? isSubMenuOpen : undefined}
      >
        <i className={`metismenu-icon ${item.icon}`} />
        <span className="metismenu-link-title">{item.label}</span>
        {item.badge && (
          <span className="sidebar-menu-badge badge bg-danger ms-auto">{item.badge}</span>
        )}
        {hasSubmenu && (
          <i className={`metismenu-state-icon pe-7s-angle-${isSubMenuOpen ? 'up' : 'down'}`} />
        )}
      </LinkComponent>
      {hasSubmenu && (
        <ul className={`metismenu-container ${isSubMenuOpen ? 'visible' : ''}`}>
          {item.content.map((child, i) => (
            <li key={i} className="metismenu-item">
              <Link
                to={child.to}
                className={`metismenu-link ${location.pathname === child.to ? 'active' : ''}`}
                onClick={toggleMobileSidebar}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

const Nav = () => {
  const enableMobileMenu = useSelector((s) => s.ThemeOptions.enableMobileMenu);
  const dispatch = useDispatch();
  const toggleMobileSidebar = () => {
    if (enableMobileMenu) {
      dispatch(setEnableMobileMenu(false));
    }
  };

  const renderMenu = (items) =>
    items.map((item, i) => (
      <SubMenu key={i} item={item} toggleMobileSidebar={toggleMobileSidebar} />
    ));

  return (
    <Fragment>
      <div className="vertical-nav-menu">
        <h5 className="app-sidebar__heading">PRO VERSION</h5>
        <ul className="metismenu-container">{renderMenu(UpgradeNav)}</ul>

        <h5 className="app-sidebar__heading">MENU</h5>
        <ul className="metismenu-container">{renderMenu(MainNav)}</ul>

        <h5 className="app-sidebar__heading">UI Components</h5>
        <ul className="metismenu-container">{renderMenu(ComponentsNav)}</ul>

        <h5 className="app-sidebar__heading">Dashboard Widgets</h5>
        <ul className="metismenu-container">{renderMenu(WidgetsNav)}</ul>

        <h5 className="app-sidebar__heading">Forms</h5>
        <ul className="metismenu-container">{renderMenu(FormsNav)}</ul>

        <h5 className="app-sidebar__heading">Charts</h5>
        <ul className="metismenu-container">{renderMenu(ChartsNav)}</ul>
      </div>
    </Fragment>
  );
};

export default Nav;
