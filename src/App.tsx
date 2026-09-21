import { Redirect, Route } from "react-router-dom";
import {
  IonApp,
  IonFab,
  IonFabButton,
  IonIcon,
  IonLabel,
  IonRouterLink,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
  useIonRouter,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import {
  homeOutline,
  giftOutline,
  storefrontOutline,
  personOutline,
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
import ForgetPassword from "./pages/forget-password/ForgetPasswordPage";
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
import { useState } from "react";
import RedeemPointPage from "./pages/redeem-point/RedeemPointPage";
import RedeemPointDetailPage from "./pages/redeem-point/RedeemPointDetailPage";
import PrivilegesDetailPage from "./pages/privileges/PrivilegesDetailPage";
import { PushNotifications } from '@capacitor/push-notifications';
import { Keyboard } from '@capacitor/keyboard';
import TenantsPage from "./pages/tenants/TenantsPage";
import LuckyDrawPage from "./pages/lucky-draw/LuckyDraw";

setupIonicReact({ mode: "ios" });

// const addListeners = async () => {
//   console.log('adding listener....')
//   await PushNotifications.addListener('pushNotificationReceived', notification => {
//     console.log('Push notification received: ', notification);
//   });
// }

const App: React.FC = () => {
  const [uid, setUid] = useState<string | null>(window.localStorage.getItem('userId'))
  const location = useIonRouter()

  Keyboard.addListener('keyboardWillShow', info => {
    if (location?.routeInfo?.pathname?.split("/")[1] === 'directories' || location?.routeInfo?.pathname?.split("/")[1] === 'home' || location?.routeInfo?.pathname?.split("/")[1] === 'privileges' || location?.routeInfo?.pathname?.split("/")[1] === 'forget-password' || location?.routeInfo?.pathname?.split("/")[1] === 'login' || location?.routeInfo?.pathname?.split("/")[1] === 'signup') {
      const fabElements = document.getElementsByTagName(
        "ion-fab-button",
      ) as HTMLCollectionOf<HTMLElement>
      for (let i = 0; i < fabElements.length; i++) {
        fabElements[i].style.display = "none";
      }
    }
  });

  Keyboard.addListener('keyboardWillHide', () => {
    if (location?.routeInfo?.pathname?.split("/")[1] === 'privileges') {
      const fabElements = document.getElementsByTagName(
        "ion-fab-button",
      ) as HTMLCollectionOf<HTMLElement>
      for (let i = 0; i < fabElements.length; i++) {
        fabElements[i].style.display = "flex";
      }
    }
  });

  // addListeners()
  return (
    <AuthProvider.Provider value={{ uid, setUid }}>
      <IonApp>
        <IonReactRouter>
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/login">
                {/* {uid !== null ? (
                  <Redirect to="/home" />
                ) : (
                  )} */}
                <LoginPage />
              </Route>
              <Route exact path="/signup">
                <RegisterPage />
              </Route>
              <Route exact path="/forget-password">
                <ForgetPasswordPage />
              </Route>
              <Route exact path="/point">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <GetPointPage />
                )}
              </Route>

              <Route exact path="/home/promotions">
                <PromotionsPage />
              </Route>
              <Route path="/home/promotions/:id">
                <PromotionsDetailPage />
              </Route>

              <Route exact path="/home/point-items">
                <RedeemPointPage />
              </Route>
              <Route path="/home/point-items/:id">
                <RedeemPointDetailPage />
              </Route>

              <Route exact path="/privileges/:id">
                <PrivilegesDetailPage />
              </Route>

              <Route exact path="/home/notifications">
                <NotificationPage />
              </Route>
              <Route path="/home/notifications/:id">
                <NotificationDetailPage />
              </Route>
              <Route exact path="/directories/:id">
                <DirectoriesDetailPage />
              </Route>
              <Route exact path="/profile/point-history">
                <HistoryPointPage />
              </Route>
              <Route exact path="/profile/detail">
                <ProfileInfoPage />
              </Route>
              <Route exact path="/profile/coupon">
                <LuckyDrawPage />
              </Route>


              <Route exact path="/tenants/:id">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <TenantsPage />
                )}
              </Route>
              <Route exact path="/home">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <HomePage />
                )}
              </Route>
              <Route exact path="/privileges">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <PrivilegesPage />
                )}
              </Route>
              <Route exact path="/directories">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <DirectoriesPage />
                )}
              </Route>
              <Route exact path="/profile">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <ProfilePage />
                )}
              </Route>
              <Route exact path="/">
                {uid === null ? (
                  <Redirect to="/login" />
                ) : (
                  <Redirect to="/home" />
                )}
              </Route>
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

              <IonTabButton></IonTabButton>
              {/* <IonTabButton className="cta-button" tab="getPoint" href="/point">
              <IonIcon aria-hidden="true" icon={qrCodeOutline} />
              <IonLabel>Get Point</IonLabel>
            </IonTabButton>
            <IonTabButton style={{ opacity: "0" }} href="/point">
              <IonIcon aria-hidden="true" icon={qrCodeOutline} />
              <IonLabel>Get Point</IonLabel>
            </IonTabButton> */}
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
            <IonFabButton routerLink="/point" routerDirection="root" >
              <IonIcon size="large" aria-hidden="true" icon={qrCodeOutline} />
              {/* Get Point */}
            </IonFabButton>
          </IonFab>
        </IonReactRouter>
      </IonApp>
    </AuthProvider.Provider>
  );
};

export default App;
