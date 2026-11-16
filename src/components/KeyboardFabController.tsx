import { useEffect } from "react";
import { useIonRouter } from "@ionic/react";
import { Keyboard } from "@capacitor/keyboard";

/** Routes where the center QR FAB must never appear */
const HIDDEN_FAB_ROOTS = new Set([
  "login",
  "signup",
  "forget-password",
  "point",
]);

const setFabVisible = (visible: boolean) => {
  const display = visible ? "flex" : "none";
  const fabElements = document.getElementsByTagName(
    "ion-fab-button"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < fabElements.length; i++) {
    fabElements[i].style.display = display;
  }
  const fabs = document.getElementsByTagName(
    "ion-fab"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < fabs.length; i++) {
    fabs[i].style.display = visible ? "" : "none";
  }
};

const pathRoot = (pathname?: string) =>
  pathname?.split("/").filter(Boolean)[0] || "";

/**
 * Owns keyboard ↔ QR fab visibility. Must render under IonReactRouter.
 * Auth routes always keep FAB hidden (including after keyboard dismiss).
 */
const KeyboardFabController: React.FC = () => {
  const location = useIonRouter();
  const pathname = location?.routeInfo?.pathname;

  useEffect(() => {
    const root = () => pathRoot(pathname);
    const syncForRoute = () => {
      setFabVisible(!HIDDEN_FAB_ROOTS.has(root()));
    };

    // Immediate sync on every navigation (logout → login included)
    syncForRoute();

    let showHandle: { remove: () => Promise<void> } | undefined;
    let hideHandle: { remove: () => Promise<void> } | undefined;

    const setup = async () => {
      try {
        showHandle = await Keyboard.addListener("keyboardWillShow", () => {
          setFabVisible(false);
        });
        hideHandle = await Keyboard.addListener("keyboardWillHide", () => {
          // Restore only if this route is allowed to show the FAB
          syncForRoute();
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
  }, [pathname]);

  return null;
};

export default KeyboardFabController;
