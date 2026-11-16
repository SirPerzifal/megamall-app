import { Redirect, Route } from "react-router-dom";
import {
  IonApp,
  IonFab,
  IonFabButton,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import {
  qrCodeOutline,
  home,
  gift,
  storefront,
  person,
} from "ionicons/icons";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/* Theme variables */
import "./theme/variables.css";
import "./theme/global.css";
import "./app.css";
import HomePage from "./pages/home/HomePage";
import PrivilegesPage from "./pages/privileges/PrivilegesPage";
import DirectoriesPage from "./pages/directories/DirectoriesPage";
import ProfilePage from "./pages/profile/ProfilePage";
import LoginPage from "./pages/login/LoginPage";
import RegisterPage from "./pages/register/RegisterPage";
import ForgetPasswordPage from "./pages/forget-password/ForgetPasswordPage";
import PromotionsPage from "./pages/promotions/PromotionsPage";
import GetPointPage from "./pages/get-point/GetPointPage";
import DirectoriesDetailPage from "./pages/directories/DirectoriesDetailPage";
import NotificationPage from "./pages/notification/NotificationPage";
import HistoryPointPage from "./pages/history-point/HistoryPointPage";
import ProfileInfoPage from "./pages/profile/ProfileInfoPage";
import NotificationDetailPage from "./pages/notification/NotificationDetailPage";
import PromotionsDetailPage from "./pages/promotions/PromotionsDetailPage";
import { AuthProvider } from "./context/AuthContext";
import { useEffect, useState, ReactNode } from "react";
import RedeemPointPage from "./pages/redeem-point/RedeemPointPage";
import RedeemPointDetailPage from "./pages/redeem-point/RedeemPointDetailPage";
import PrivilegesDetailPage from "./pages/privileges/PrivilegesDetailPage";
import TenantsPage from "./pages/tenants/TenantsPage";
import LuckyDrawPage from "./pages/lucky-draw/LuckyDraw";
import KeyboardFabController from "./components/KeyboardFabController";
import { hydrateSessionUid, readLocalUid } from "./utils/sessionUid";

setupIonicReact({ mode: "ios" });

interface MainTabsProps {
  uid: string | null;
  setIsGuest: (val: boolean) => void;
}

const RequireAuth: React.FC<{
  uid: string | null;
  setIsGuest?: (val: boolean) => void;
  children: ReactNode;
}> = ({ uid, setIsGuest, children }) => {
  useEffect(() => {
    if (uid === null && setIsGuest) {
      setIsGuest(false);
    }
  }, [uid, setIsGuest]);

  if (uid === null) {
    return <Redirect to="/login" />;
  }
  return <>{children}</>;
};

/** Authenticated or guest shell — remounts cleanly after each login (no leftover Privileges tab). */
const MainTabs: React.FC<MainTabsProps> = ({ uid, setIsGuest }) => (
  <>
    <KeyboardFabController />
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/point">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <GetPointPage />
          </RequireAuth>
        </Route>

        <Route exact path="/home/promotions">
          <PromotionsPage />
        </Route>
        <Route path="/home/promotions/:id">
          <PromotionsDetailPage />
        </Route>

        <Route exact path="/home/point-items">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <RedeemPointPage />
          </RequireAuth>
        </Route>
        <Route path="/home/point-items/:id">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <RedeemPointDetailPage />
          </RequireAuth>
        </Route>

        <Route exact path="/privileges/:id">
          <PrivilegesDetailPage />
        </Route>

        <Route exact path="/home/notifications">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <NotificationPage />
          </RequireAuth>
        </Route>
        <Route path="/home/notifications/:id">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <NotificationDetailPage />
          </RequireAuth>
        </Route>
        <Route exact path="/directories/:id">
          <DirectoriesDetailPage />
        </Route>
        <Route exact path="/profile/point-history">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <HistoryPointPage />
          </RequireAuth>
        </Route>
        <Route exact path="/profile/detail">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <ProfileInfoPage />
          </RequireAuth>
        </Route>
        <Route exact path="/profile/coupon">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <LuckyDrawPage />
          </RequireAuth>
        </Route>

        <Route exact path="/tenants/:id">
          <TenantsPage />
        </Route>
        <Route exact path="/home">
          <HomePage />
        </Route>
        <Route exact path="/privileges">
          <PrivilegesPage />
        </Route>
        <Route exact path="/directories">
          <DirectoriesPage />
        </Route>
        <Route exact path="/profile">
          <RequireAuth uid={uid} setIsGuest={setIsGuest}>
            <ProfilePage />
          </RequireAuth>
        </Route>
        {/* Auth URLs while logged-in → always Home (never last tab) */}
        {uid !== null ? (
          <>
            <Route exact path="/login">
              <Redirect to="/home" />
            </Route>
            <Route exact path="/signup">
              <Redirect to="/home" />
            </Route>
            <Route exact path="/">
              <Redirect to="/home" />
            </Route>
          </>
        ) : (
          <Route exact path="/">
            <Redirect to="/home" />
          </Route>
        )}
      </IonRouterOutlet>

      <IonTabBar slot="bottom" className="ion-custom-tab" style={{ zIndex: "0" }}>
        <IonTabButton tab="home" href="/home">
          <IonIcon aria-hidden="true" icon={home} />
          <IonLabel>Home</IonLabel>
        </IonTabButton>
        <IonTabButton tab="privileges" href="/privileges">
          <IonIcon aria-hidden="true" icon={gift} />
          <IonLabel>Privileges</IonLabel>
        </IonTabButton>

        {uid !== null && (
          <IonTabButton
            tab="point-spacer"
            href="/point"
            disabled
            aria-hidden="true"
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <IonIcon aria-hidden="true" icon={qrCodeOutline} />
            <IonLabel>Get Point</IonLabel>
          </IonTabButton>
        )}
        <IonTabButton tab="directories" href="/directories">
          <IonIcon aria-hidden="true" icon={storefront} />
          <IonLabel>Directory</IonLabel>
        </IonTabButton>
        <IonTabButton
          tab="profile"
          href={uid !== null ? "/profile" : undefined}
          onClick={
            uid === null
              ? (e) => {
                  e.preventDefault();
                  setIsGuest(false);
                }
              : undefined
          }
        >
          <IonIcon aria-hidden="true" icon={person} />
          <IonLabel>Profile</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
    {uid !== null && (
      <IonFab slot="fixed" vertical="bottom" horizontal="center">
        <IonFabButton routerLink="/point" routerDirection="root">
          <IonIcon size="large" aria-hidden="true" icon={qrCodeOutline} />
        </IonFabButton>
      </IonFab>
    )}
  </>
);

const App: React.FC = () => {
  const [uid, setUid] = useState<string | null>(readLocalUid());
  const [isGuest, setIsGuestState] = useState<boolean>(
    () => sessionStorage.getItem("isGuest") === "true"
  );

  const setIsGuest = (val: boolean) => {
    if (val) {
      sessionStorage.setItem("isGuest", "true");
    } else {
      sessionStorage.removeItem("isGuest");
    }
    setIsGuestState(val);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const hydrated = await hydrateSessionUid();
      if (!cancelled) {
        setUid(hydrated);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthProvider.Provider value={{ uid, setUid, isGuest, setIsGuest }}>
      <IonApp>
        <IonReactRouter>
          {/*
            Auth screens live OUTSIDE IonTabs so logout fully unmounts tab stack.
            That stops Privileges/Home from surviving into the next login.
          */}
          {uid === null && !isGuest ? (
            <IonRouterOutlet>
              <Route exact path="/login">
                <LoginPage />
              </Route>
              <Route exact path="/signup">
                <RegisterPage />
              </Route>
              <Route exact path="/forget-password">
                <ForgetPasswordPage />
              </Route>
              <Route>
                <Redirect to="/login" />
              </Route>
            </IonRouterOutlet>
          ) : (
            <MainTabs uid={uid} setIsGuest={setIsGuest} />
          )}
        </IonReactRouter>
      </IonApp>
    </AuthProvider.Provider>
  );
};

export default App;
