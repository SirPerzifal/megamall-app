import {
  LifeCycleCallback,
  useIonViewWillEnter,
  useIonViewWillLeave,
} from "@ionic/react";

const onEnter: LifeCycleCallback = () => {
  const elements = document.getElementsByTagName(
    "ion-tab-bar",
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.display = "none";
  }

  const fabElements = document.getElementsByTagName(
    "ion-fab-button",
  ) as HTMLCollectionOf<HTMLElement>
  for (let i = 0; i < fabElements.length; i++) {
    fabElements[i].style.display = "none";
  }
};

const onLeave: LifeCycleCallback = () => {
  const elements = document.getElementsByTagName(
    "ion-tab-bar",
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.display = "flex";
  }

  const fabElements = document.getElementsByTagName(
    "ion-fab-button",
  ) as HTMLCollectionOf<HTMLElement>
  for (let i = 0; i < fabElements.length; i++) {
    fabElements[i].style.display = "flex";
  }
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
