import {
  LifeCycleCallback,
  useIonViewWillEnter,
  useIonViewWillLeave,
} from "@ionic/react";

const setTabBarVisible = (visible: boolean) => {
  const display = visible ? "flex" : "none";
  const elements = document.getElementsByTagName(
    "ion-tab-bar"
  ) as HTMLCollectionOf<HTMLElement>;
  for (let i = 0; i < elements.length; i++) {
    elements[i].style.display = display;
  }
};

const onEnter: LifeCycleCallback = () => {
  setTabBarVisible(false);
};

const onLeave: LifeCycleCallback = () => {
  setTabBarVisible(true);
};

/**
 * Hide/show ion-tab-bar on page life cycle.
 * FAB visibility is owned by KeyboardFabController + auth gate in App.
 */
const useHideIonTabBar = () => {
  useIonViewWillEnter(onEnter);
  useIonViewWillLeave(onLeave);
};

export default useHideIonTabBar;
