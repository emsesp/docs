/**
 * Wraps the standard sidebar to scroll the current page's link into view,
 * so it is visible in long sidebars. Idea from the Ionic docs (Apache-2.0).
 */
import React, { useEffect } from 'react'
import { useLocation } from '@docusaurus/router'
import DocSidebar from '@theme-original/DocSidebar'

function scrollActiveLinkIntoView() {
  const link = document.querySelector('.theme-doc-sidebar-container .menu__link--active')
  let menu = link?.parentElement
  while (menu && menu.scrollHeight <= menu.clientHeight) menu = menu.parentElement
  // Only the sidebar scrolls: scrollIntoView would also move the page.
  if (!menu || menu === document.documentElement || menu === document.body) return
  const linkBox = link.getBoundingClientRect()
  const menuBox = menu.getBoundingClientRect()
  if (linkBox.top >= menuBox.top && linkBox.bottom <= menuBox.bottom) return
  menu.scrollTop += linkBox.top - menuBox.top - menu.clientHeight / 2
}

export default function DocSidebarWrapper(props) {
  const { pathname } = useLocation()

  useEffect(() => {
    // Wait for categories to expand after navigation.
    const timer = setTimeout(scrollActiveLinkIntoView, 100)
    return () => clearTimeout(timer)
  }, [pathname])

  return <DocSidebar {...props} />
}
