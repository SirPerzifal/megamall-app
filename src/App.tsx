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
import { useState, ReactNode } from "react";
import RedeemPointPage from "./pages/redeem-point/RedeemPointPage";
import RedeemPointDetailPage from "./pages/redeem-point/RedeemPointDetailPage";
import PrivilegesDetailPage from "./pages/privileges/PrivilegesDetailPage";
import TenantsPage from "./pages/tenants/TenantsPage";
import LuckyDrawPage from "./pages/lucky-draw/LuckyDraw";
import KeyboardFabController from "./components/KeyboardFabController";

setupIonicReact({ mode: "ios" });

const RequireAuth: React.FC<{ uid: string | null; children: ReactNode }> = ({
  uid,
  children,
}) => (uid === null ? <Redirect to="/login" /> : <>{children}</>);

const App: React.FC = () => {
  const [uid, setUid] = useState<string | null>(window.localStorage.getItem("userId"));

  return (
    <AuthProvider.Provider value={{ uid, setUid }}>
      <IonApp>
        <IonReactRouter>
          <KeyboardFabController />
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/login">
                {uid !== null ? <Redirect to="/home" /> : <LoginPage />}
              </Route>
              <Route exact path="/signup">
                <RegisterPage />
              </Route>
              <Route exact path="/forget-password">
                <ForgetPasswordPage />
              </Route>
              <Route exact path="/point">
                <RequireAuth uid={uid}>
                  <GetPointPage />
                </RequireAuth>
              </Route>

              <Route exact path="/home/promotions">
                <RequireAuth uid={uid}>
                  <PromotionsPage />
                </RequireAuth>
              </Route>
              <Route path="/home/promotions/:id">
                <RequireAuth uid={uid}>
                  <PromotionsDetailPage />
                </RequireAuth>
              </Route>

              <Route exact path="/home/point-items">
                <RequireAuth uid={uid}>
                  <RedeemPointPage />
                </RequireAuth>
              </Route>
              <Route path="/home/point-items/:id">
                <RequireAuth uid={uid}>
                  <RedeemPointDetailPage />
                </RequireAuth>
              </Route>

              <Route exact path="/privileges/:id">
                <RequireAuth uid={uid}>
                  <PrivilegesDetailPage />
                </RequireAuth>
              </Route>

              <Route exact path="/home/notifications">
                <RequireAuth uid={uid}>
                  <NotificationPage />
                </RequireAuth>
              </Route>
              <Route path="/home/notifications/:id">
                <RequireAuth uid={uid}>
                  <NotificationDetailPage />
                </RequireAuth>
              </Route>
              <Route exact path="/directories/:id">
                <RequireAuth uid={uid}>
                  <DirectoriesDetailPage />
                </RequireAuth>
              </Route>
              <Route exact path="/profile/point-history">
                <RequireAuth uid={uid}>
                  <HistoryPointPage />
                </RequireAuth>
              </Route>
              <Route exact path="/profile/detail">
                <RequireAuth uid={uid}>
                  <ProfileInfoPage />
                </RequireAuth>
              </Route>
              <Route exact path="/profile/coupon">
                <RequireAuth uid={uid}>
                  <LuckyDrawPage />
                </RequireAuth>
              </Route>

              <Route exact path="/tenants/:id">
                <RequireAuth uid={uid}>
                  <TenantsPage />
                </RequireAuth>
              </Route>
              <Route exact path="/home">
                <RequireAuth uid={uid}>
                  <HomePage />
                </RequireAuth>
              </Route>
              <Route exact path="/privileges">
                <RequireAuth uid={uid}>
                  <PrivilegesPage />
                </RequireAuth>
              </Route>
              <Route exact path="/directories">
                <RequireAuth uid={uid}>
                  <DirectoriesPage />
                </RequireAuth>
              </Route>
              <Route exact path="/profile">
                <RequireAuth uid={uid}>
                  <ProfilePage />
                </RequireAuth>
              </Route>
              <Route exact path="/">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <Redirect to="/home" />
                )}
              </Route>
            </IonRouterOutlet>

            <IonTabBar
              slot="bottom"
              className="ion-custom-tab"
              style={{ zIndex: "0" }}
            >
              <IonTabButton tab="home" href="/home">
                <IonIcon aria-hidden="true" icon={home} />
                <IonLabel>Home</IonLabel>
              </IonTabButton>
              <IonTabButton tab="privileges" href="/privileges">
                <IonIcon aria-hidden="true" icon={gift} />
                <IonLabel>Privileges</IonLabel>
              </IonTabButton>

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
              <IonTabButton tab="directories" href="/directories">
                <IonIcon aria-hidden="true" icon={storefront} />
                <IonLabel>Directory</IonLabel>
              </IonTabButton>
              <IonTabButton tab="profile" href="/profile">
                <IonIcon aria-hidden="true" icon={person} />
                <IonLabel>Profile</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
          <IonFab slot="fixed" vertical="bottom" horizontal="center">
            <IonFabButton routerLink="/point" routerDirection="root">
              <IonIcon size="large" aria-hidden="true" icon={qrCodeOutline} />
            </IonFabButton>
          </IonFab>
        </IonReactRouter>
      </IonApp>
    </AuthProvider.Provider>
  );
};

export default App;
