import {
  IonButton,
  IonContent,
  IonGrid,
  IonIcon,
  IonImg,
  IonInput,
  IonPage,
  IonRouterLink,
  IonRow,
  IonText,
  IonAlert,
  IonLoading,
  useIonViewWillEnter,
} from "@ionic/react";
import ExploreContainer from "../../components/ExploreContainer";
import "./ForgetPasswordPage.css";
import { SyntheticEvent, useState } from "react";
import useHideIonTabBar from "../../hooks/UserHideIonTabBar";
import { useHistory } from "react-router";
import { chevronBackOutline } from "ionicons/icons";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";

const ForgetPasswordPage: React.FC = () => {
  useHideIonTabBar();
  const { StorageAccessToken } = useStorage
  const history = useHistory();
  const [phoneNo, setPhoneNo] = useState<string | null>(null)
  const [accessToken, setAccessToken] = useState<string>('')
  const [isError, setIsError] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isSuccess, setIsSuccess] = useState<boolean>(false)
  const [successMessage, setSuccessMessage] = useState<string>('')

  const handleClick = async (e: SyntheticEvent) => {
    e.preventDefault();

    if (!phoneNo) {
      setErrorMessage("Nomor ponsel wajib diisi");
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
        phone: phoneNo
      };
      const res = await postRequest('/change-password', data);
      const result = res?.data?.result;

      if (res?.status === 200 && result?.status !== 400 && result?.status !== 401 && result?.status !== 404 && result?.status !== 'error') {
        const msg = result?.message || res?.data?.message || "Instruksi pengaturan ulang kata sandi telah dikirim.";
        setSuccessMessage(msg);
        setIsSuccess(true);
      } else {
        const errMessage = result?.message || res?.data?.message || "Nomor ponsel tidak terdaftar";
        setErrorMessage(errMessage);
        setIsError(true);
      }
    } catch (err: any) {
      console.log(err, 'check error');
      if (err?.response?.status === 500) {
        setErrorMessage('Internal Server Error');
      } else {
        const errMessage = err?.response?.data?.result?.message || err?.response?.data?.message || err?.message;
        setErrorMessage(errMessage && errMessage !== "undefined" ? errMessage : "Nomor ponsel tidak ditemukan atau terjadi kesalahan");
      }
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessDismiss = () => {
    setIsSuccess(false);
    history.push('/login');
  };

  useIonViewWillEnter(async () => {
    const token = await StorageAccessToken()
    setAccessToken(token)
  });

  return (
    <IonPage>
      {/* <IonHeader>
          <IonToolbar>
            <IonTitle>Login Page</IonTitle>
          </IonToolbar>
        </IonHeader> */}
      <IonContent fullscreen className="ion-padding-horizontal ion-apps-bg">
        {/* https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png */}
        <IonGrid style={{ marginTop: "60px" }}>
          {/* <IonHeader collapse="condense">
              <IonToolbar>
                <IonTitle size="large">Login Page</IonTitle>
              </IonToolbar>
            </IonHeader> */}
          <IonRouterLink
            color="dark"
            routerLink="/login"
            routerDirection="back"
          >
            <IonIcon
              aria-hidden="true"
              icon={chevronBackOutline}
              size="large"
            />
          </IonRouterLink>
          <IonRow className="ion-justify-content-center">
            <IonImg
              style={{ width: "20%" }}
              src="https://res.cloudinary.com/dyqsjhine/image/upload/v1692088601/megamall/logo-megamall.png"
              alt="Megamall Logo"
              onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
            />
          </IonRow>
          <IonRow className="ion-justify-content-center ion-text-center ion-margin-top">
            <h1 style={{ margin: 0, lineHeight: 1 }}>
              <IonText className="ion-text-uppercase ion-text-2xl ion-font-semibold">
                atur ulang kata sandi
              </IonText>
            </h1>
            {/* <h1>
              </h1> */}
          </IonRow>
          <IonRow className="ion-justify-content-center ion-padding-top ion-text-center">
            <IonText className="ion-text-sm">
              Masukkan nomor ponsel anda untuk mengubah Kata Sandi.
            </IonText>
          </IonRow>
          <IonRow style={{ margin: "40px 0 20px 0" }}>
            <IonInput
              label="NOMOR PONSEL"
              className="ion-custom-input"
              labelPlacement="floating"
              placeholder="Enter text"
              onIonInput={(e) => e?.detail?.value ? setPhoneNo(e.detail.value) : setPhoneNo(null)}
              type="number"
            ></IonInput>
          </IonRow>

          <IonRow className="ion-justify-content-center">
            <IonButton
              onClick={handleClick}
              className="ion-margin-top ion-login-button"
              type="button"
              size="default"
            >
              <IonText className="ion-text-uppercase">lanjut</IonText>
            </IonButton>
          </IonRow>
        </IonGrid>
      </IonContent>
      <IonAlert
        isOpen={isError}
        header={errorMessage}
        buttons={['OK']}
        onDidDismiss={() => setIsError(false)}
      ></IonAlert>
      <IonAlert
        isOpen={isSuccess}
        header={successMessage}
        buttons={['OK']}
        onDidDismiss={handleSuccessDismiss}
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

export default ForgetPasswordPage;
