import { useEffect } from "react";
import { useIonRouter } from "@ionic/react";
import { Keyboard } from "@capacitor/keyboard";

const HIDE_FAB_ROOTS = new Set([
  "directories",
  "home",
  "privileges",
  "forget-password",
  "login",
  "signup",
]);

const setFabVisible = (visible: boolean) => {
  const display = visible ? "flex" : "none";
  const fabElements = document.getElementsByTagName(
    "ion-fab-button"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < fabElements.length; i++) {
    fabElements[i].style.display = display;
  }
};

/**
 * Owns keyboard ↔ QR fab visibility. Must render under IonReactRouter.
 */
const KeyboardFabController: React.FC = () => {
  const location = useIonRouter();

  useEffect(() => {
    const root = () =>
      location?.routeInfo?.pathname?.split("/").filter(Boolean)[0] || "";

    let showHandle: { remove: () => Promise<void> } | undefined;
    let hideHandle: { remove: () => Promise<void> } | undefined;

    const setup = async () => {
      showHandle = await Keyboard.addListener("keyboardWillShow", () => {
        if (HIDE_FAB_ROOTS.has(root())) {
          setFabVisible(false);
        }
      });
      hideHandle = await Keyboard.addListener("keyboardWillHide", () => {
        // Restore FAB on tab roots; Get Point page uses its own chrome
        if (root() !== "point") {
          setFabVisible(true);
        }
      });
    };

    setup();

    return () => {
      showHandle?.remove();
      hideHandle?.remove();
    };
  }, [location?.routeInfo?.pathname]);

  return null;
};

export default KeyboardFabController;
