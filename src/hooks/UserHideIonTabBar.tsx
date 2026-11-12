import {
  LifeCycleCallback,
  useIonViewWillEnter,
  useIonViewWillLeave,
} from "@ionic/react";

const setChromeVisible = (visible: boolean) => {
  const display = visible ? "flex" : "none";
  const elements = document.getElementsByTagName(
    "ion-tab-bar",
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.display = display;
  }

  const fabElements = document.getElementsByTagName(
    "ion-fab-button",
  ) as HTMLCollectionOf<HTMLElement>
  for (let i = 0; i < fabElements.length; i++) {
    fabElements[i].style.display = display;
  }
};

const onEnter: LifeCycleCallback = () => {
  setChromeVisible(false);
};

const onLeave: LifeCycleCallback = () => {
  setChromeVisible(true);
};

/**
 *
 * Used to hide/show the `ion-tab-bar` on page life cycle
 */
const useHideIonTabBar = () => {
  useIonViewWillEnter(onEnter);
  useIonViewWillLeave(onLeave);
};

export default useHideIonTabBar;
