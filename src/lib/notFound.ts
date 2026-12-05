import { createContext, useContext, useLayoutEffect } from 'react';

// Whether the page shown is the "not found" one. An address can look like a
// chapter or a practice (/chapters/99, /practice/breath/xxx) and still be
// unknown; the frame (bottom bar, the practice's dark stage, the cat) then
// stays as on any ordinary page. The Layout holds the value; NotFound sets it.
type NotFoundState = { missing: boolean; setMissing: (missing: boolean) => void };

export const NotFoundContext = createContext<NotFoundState>({ missing: false, setMissing: () => {} });

/** The page shown is the "not found" one (false outside the Layout). */
export const usePageMissing = () => useContext(NotFoundContext).missing;

/** Called by the "not found" page: it says so before it is painted, and takes it back when it goes. */
export function useMarkMissing() {
  const { setMissing } = useContext(NotFoundContext);
  useLayoutEffect(() => {
    setMissing(true);
    return () => setMissing(false);
  }, [setMissing]);
}
