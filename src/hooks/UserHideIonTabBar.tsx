import {
  LifeCycleCallback,
  useIonViewWillEnter,
  useIonViewWillLeave,
} from "@ionic/react";
import { useEffect } from "react";
import { setBottomNavigationVisible } from "../components/KeyboardFabController";

const onEnter: LifeCycleCallback = () => {
  setBottomNavigationVisible(false);
};

const onLeave: LifeCycleCallback = () => {
  setBottomNavigationVisible(true);
};

/**
 * Hide/show bottom navigation (ion-tab-bar + QR fab) on page life cycle.
 * Also registers useEffect cleanup to guarantee restoration if an unmount occurs.
 */
const useHideIonTabBar = () => {
  useIonViewWillEnter(onEnter);
  useIonViewWillLeave(onLeave);

  useEffect(() => {
    setBottomNavigationVisible(false);
    return () => {
      setBottomNavigationVisible(true);
    };
  }, []);
};

export default useHideIonTabBar;
