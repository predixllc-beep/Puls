import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(false);

  React.useEffect(() => {
    const checkIsMobile = () => window.innerWidth < MOBILE_BREAKPOINT;
    
    // We defer the initial update 
    const timer = setTimeout(() => {
        setIsMobile(checkIsMobile())
    }, 0);

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    return () => {
      clearTimeout(timer);
      mql.removeEventListener("change", onChange);
    }
  }, [])

  return !!isMobile
}
