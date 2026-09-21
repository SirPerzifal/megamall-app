import {
  InputChangeEventDetail,
  IonAlert,
  IonButton,
  IonContent,
  IonGrid,
  IonIcon,
  IonImg,
  IonInput,
  IonLoading,
  IonPage,
  IonRouterLink,
  IonRow,
  IonText,
  useIonViewWillEnter,
} from "@ionic/react";
import "./LoginPage.css";
import { BaseSyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { useHistory } from "react-router";
import AccessToken from "../../hooks/useAccessToken";
import { postRequest } from "../../service/axios-api";
import useStorage from "../../hooks/useStorage";
import { useAuth } from '../../hooks/useAuth';
import { eye, eyeOffOutline, eyeOutline } from "ionicons/icons";
import { App } from '@capacitor/app';


const LoginPage: React.FC = () => {
  useHideIonTabBar();
  const { StorageAccessToken, setStorageUser } = useStorage
  const history = useHistory();
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null)
  const [password, setPassword] = useState<string>('')
  const [accessToken, setAccessToken] = useState<string>('')
  const [isError, setIsError] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const { login } = useAuth();

  App.addListener('backButton', () => {
    App.exitApp()
  })

  useIonViewWillEnter(async () => {
    let accessToken = await StorageAccessToken()
    // let accessToken = await AccessToken()
    setAccessToken(accessToken)
  });

  const handleLogin = async (e: BaseSyntheticEvent) => {
    e.preventDefault();

    if (!phoneNumber || !password) {
      setErrorMessage("Nomor ponsel dan kata sandi wajib diisi");
      setIsError(true);
      return;
    }

    setIsLoading(true);

    try {
      let currentToken = accessToken;
      if (!currentToken) {
        currentToken = await StorageAccessToken();
        if (currentToken) {
          setAccessToken(currentToken);
        }
      }

      const data = {
        access_token: currentToken,
        phone: phoneNumber,
        password: password
      };
      const res = await postRequest('/login', data);
      const result = res?.data?.result;
      const uid = result?.uid;

      if (uid !== undefined && uid !== null) {
        await setStorageUser(uid);
        login(uid);
        setPhoneNumber(null);
        setPassword('');
        // history.replace('/home')
        history.push("/home");
      } else {
        const errMessage = result?.message || res?.data?.message || "Nomor ponsel atau kata sandi salah";
        setErrorMessage(errMessage);
        setIsError(true);
      }
    } catch (err: any) {
      console.log(err, 'check error');
      if (err?.response?.status === 500) {
        setErrorMessage('Internal Server Error');
      } else {
        const errMessage = err?.response?.data?.result?.message || err?.response?.data?.message || err?.message;
        setErrorMessage(errMessage && errMessage !== "undefined" ? errMessage : "Gagal masuk, silakan coba beberapa saat lagi");
      }
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: InputChangeEventDetail) => {
    console.log(e)
  }

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding-horizontal ion-login-page">
        <IonGrid style={{ marginTop: "60px" }}>
          <IonRow className="ion-justify-content-center">
            <IonImg
              style={{ width: "30%" }}
              src="https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png"
              alt="Megamall Logo"
              onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
            />
          </IonRow>
          <IonRow className="ion-justify-content-center ion-padding-top">
            <IonText className="ion-text-uppercase">selamat datang di</IonText>
          </IonRow>
          <IonRow className="ion-justify-content-center ion-text-center">
            <h1 style={{ margin: 0, lineHeight: 1 }}>
              <IonText className="ion-text-uppercase ion-text-4xl ion-font-semibold">
                mega mall
              </IonText>
              <br />
              <IonText className="ion-text-uppercase ion-text-4xl ion-font-semibold">
                batam center
              </IonText>
            </h1>
          </IonRow>
          <IonRow className="ion-justify-content-center ion-padding-top">
            <IonText className="">Masuk untuk mulai</IonText>
          </IonRow>
          <IonRow>
            <IonInput
              label="NOMOR PONSEL"
              // className="ion-custom-input ion-invalid ion-touched"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan nomor ponsel"
              value={phoneNumber}
              onIonInput={(e) => e?.detail?.value ? setPhoneNumber(e.detail.value) : setPhoneNumber(null)}
              type="number"
            ></IonInput>
          </IonRow>
          <IonRow className="ion-position-relative ion-align-items-center ion-justify-content-end">
            <IonInput
              label="KATA SANDI"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="masukkan kata sandi"
              type={showPassword ? "text" : "password"}
              clearOnEdit={false}
              value={password}
              onIonInput={(e) => e?.detail?.value ? setPassword(e.detail.value) : setPassword('')}
            >
            </IonInput>
            {!showPassword ? (
              <div
                className="ion-position-absolute ion-pe-4 ion-pt-4"
                onClick={() => setShowPassword(true)}
              >
                <IonIcon
                  icon={eyeOffOutline}
                  className="ion-icon ion-w-6"
                  size="large"
                />
              </div>
            ) : (
              <div
                className="ion-position-absolute ion-pe-4 ion-pt-4"
                onClick={() => setShowPassword(false)}
              >
                <IonIcon
                  icon={eyeOutline}
                  className="ion-icon ion-w-6"
                  size="large"
                />
              </div>
            )}
          </IonRow>

          <IonRow className="ion-justify-content-end">
            <IonText>
              <IonRouterLink
                color={"dark"}
                routerLink="/forget-password"
                routerDirection="forward"
                className="ion-text-sm ion-underline"
              >
                {" "}
                Lupa Kata Sandi ?
              </IonRouterLink>
            </IonText>
          </IonRow>

          <IonRow className="ion-justify-content-center">
            <IonButton
              onClick={handleLogin}
              className="ion-margin-top ion-login-button"
              type="button"
              size="default"
            >
              <IonText className="ion-text-uppercase">masuk</IonText>
            </IonButton>
          </IonRow>

          <IonRow className="ion-justify-content-center">
            <IonText className="ion-margin-top ion-text-sm">
              Belum punya akun?{" "}
              {/* <IonNavLink routerDirection="forward" component={() => <RegisterPage/>}>
                <IonButton>Daftar</IonButton>
              </IonNavLink> */}
              <IonRouterLink
                routerLink="/signup"
                routerDirection="forward"
                // href="/signup"
                className="ion-underline"
              >
                Daftar
              </IonRouterLink>
              {/* <IonRouterLink
                routerDirection="forward"
                href="/signup"
                className="ion-underline"
              >
                Daftar
              </IonRouterLink> */}
            </IonText>
          </IonRow>

          <IonRow className="ion-margin-top ion-justify-content-center">
            <IonText className="ion-text-sm ion-m-auto ion-mt-16 ion-w-full ion-text-center ion-powered-text">
              powered by{" "}
              <span
                style={{ fontFamily: "Hemi Head" }}
                className="ion-text-uppercase"
              >
                sgeede
              </span>
            </IonText>
          </IonRow>
        </IonGrid>
      </IonContent>
      <IonAlert
        isOpen={isError}
        header={errorMessage}
        buttons={['OK']}
        onDidDismiss={() => setIsError(false)}
      ></IonAlert>
      <IonLoading
        isOpen={isLoading}
        message="Loading..."
        duration={10000}
        onDidDismiss={() => setIsLoading(false)}
        spinner="circles"
      />
    </IonPage>
  );
};

export default LoginPage;
