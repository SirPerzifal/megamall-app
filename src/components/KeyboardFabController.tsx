import { useEffect, useRef } from "react";
import { useIonRouter } from "@ionic/react";
import { Keyboard } from "@capacitor/keyboard";

/** Main tab routes where the bottom navigation (tab bar + center QR FAB) must be visible */
const MAIN_TAB_PATHS = new Set([
  "/home",
  "/privileges",
  "/directories",
  "/profile",
]);

export const isMainTabRoute = (pathname?: string): boolean => {
  if (!pathname) return false;
  const clean = pathname.split("?")[0].replace(/\/$/, "");
  return MAIN_TAB_PATHS.has(clean);
};

export const setBottomNavigationVisible = (visible: boolean) => {
  const display = visible ? "flex" : "none";

  const tabBars = document.getElementsByTagName(
    "ion-tab-bar"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < tabBars.length; i++) {
    tabBars[i].style.display = display;
  }

  const fabs = document.getElementsByTagName(
    "ion-fab"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < fabs.length; i++) {
    fabs[i].style.display = visible ? "" : "none";
  }

  const fabButtons = document.getElementsByTagName(
    "ion-fab-button"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < fabButtons.length; i++) {
    fabButtons[i].style.display = visible ? "flex" : "none";
  }
};

/**
 * Owns bottom navigation (ion-tab-bar + QR fab) visibility across all navigation events.
 * Must render under IonReactRouter.
 * - Main tab routes (/home, /privileges, /directories, /profile) always show bottom navigation.
 * - Sub-routes / detail pages / auth routes hide bottom navigation.
 * - Native keyboard dismiss/show hides the floating FAB to prevent input obstruction.
 */
const KeyboardFabController: React.FC = () => {
  const location = useIonRouter();
  const pathname = location?.routeInfo?.pathname;
  const isKeyboardOpenRef = useRef(false);

  useEffect(() => {
    const isMain = isMainTabRoute(pathname);

    if (isMain) {
      if (!isKeyboardOpenRef.current) {
        setBottomNavigationVisible(true);
      } else {
        // While keyboard is open on a main tab, keep tab bar but hide floating FAB
        const tabBars = document.getElementsByTagName(
          "ion-tab-bar"
        ) as HTMLCollectionOf<HTMLElement>;
        for (let i = 0; i < tabBars.length; i++) {
          tabBars[i].style.display = "flex";
        }
        const fabs = document.getElementsByTagName(
          "ion-fab"
        ) as HTMLCollectionOf<HTMLElement>;
        for (let i = 0; i < fabs.length; i++) {
          fabs[i].style.display = "none";
        }
      }
    } else {
      setBottomNavigationVisible(false);
    }
  }, [pathname]);

  useEffect(() => {
    let showHandle: { remove: () => Promise<void> } | undefined;
    let hideHandle: { remove: () => Promise<void> } | undefined;

    const setup = async () => {
      try {
        showHandle = await Keyboard.addListener("keyboardWillShow", () => {
          isKeyboardOpenRef.current = true;
          const fabs = document.getElementsByTagName(
            "ion-fab"
          ) as HTMLCollectionOf<HTMLElement>;
          for (let i = 0; i < fabs.length; i++) {
            fabs[i].style.display = "none";
          }
        });
        hideHandle = await Keyboard.addListener("keyboardWillHide", () => {
          isKeyboardOpenRef.current = false;
          if (isMainTabRoute(location?.routeInfo?.pathname)) {
            setBottomNavigationVisible(true);
          }
        });
      } catch {
        // Keyboard plugin is native-only (web/tests)
      }
    };

    setup();

    return () => {
      showHandle?.remove();
      hideHandle?.remove();
    };
  }, [location]);

  return null;
};

export default KeyboardFabController;
