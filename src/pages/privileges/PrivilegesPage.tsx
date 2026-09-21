import {
  IonButton,
  IonCol,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonList,
  IonLoading,
  IonModal,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonRow,
  IonSearchbar,
  IonSkeletonText,
  IonText,
  RefresherEventDetail,
  SearchbarCustomEvent,
  useIonViewWillEnter,
  useIonRouter
} from "@ionic/react";
import {
  optionsOutline,
} from "ionicons/icons";
import { useRef, useState } from "react";
import "./PrivilegesPage.css";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";
import { Keyboard } from '@capacitor/keyboard';

const PrivilegesPage: React.FC = () => {
  const { StorageAccessToken, StorageUser, setStorageHeader, StorageHeader, setStoragePrivileges, StoragePrivileges, StoragePrivilegesCategories, setStoragePrivilegesCategories } = useStorage
  const location = useIonRouter()

  const modal = useRef<HTMLIonModalElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [privileges, setPrivileges] = useState<Array<object>>([])
  const [privilegesCategories, setPrivilegesCategories] = useState<Array<string>>([])
  const [userInput, setUserInput] = useState<string>('')
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [categoryFilter, setCategoryFilter] = useState(window.localStorage.getItem("categoryFilter"))
  const [headerSrc, setHeaderSrc] = useState<string | undefined>('')

  const getHeaderSrc = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token
        }
        const res = await postRequest('/main-banner', data)
        setHeaderSrc(res?.data?.result?.banner)
        if (res?.data?.result?.banner) {
          setStorageHeader(res?.data?.result?.banner)
        }
      } catch (err: any) {
        console.log(err)
      }
    }
    // setIsPointItemsLoading(false)
  }

  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    setIsLoading(true)
    // Any calls to load data go here
    // const token = await StorageAccessToken()
    const token = await StorageAccessToken()

    await getPrivileges(token)
    setCategoryFilter('all')
    setUserInput('')
    event.detail.complete();
    // setTimeout(async () => {
    // }, 2000);
  }

  const getPrivileges = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        const res = await postRequest('/privileges', data)
        console.log(res, 'check here privileges')
        if (res) {
          setPrivileges(res?.data?.result?.data)
          setStoragePrivileges(res?.data?.result?.data)
          setPrivilegesCategories(res?.data?.result?.category)
          setStoragePrivilegesCategories(res?.data?.result?.category)
        }
      } catch (err: any) {
        console.log(err, 'check error')
      }
    }
    setIsLoading(false)
  }

  const handleInputChange = (e: SearchbarCustomEvent) => {
    const { value } = e.detail;
    setIsSearching(true)
    setUserInput(value || '')
  }

  const handleSearching = async () => {
    if (userInput != '') {
      const storagePrivileges = await StoragePrivileges()

      const categoryFilteredPrivileges = storagePrivileges.filter(
        (priv: any) =>
          priv?.category_ids.includes(categoryFilter?.toLowerCase())
      );
      const filteredPrivileges = categoryFilteredPrivileges.filter(
        (priv: any) =>
          priv?.shop.toLowerCase().includes(userInput.toLowerCase()) ||
          priv?.title.toLowerCase().includes(userInput.toLowerCase())
      );
      setPrivileges(filteredPrivileges)
    } else {
      const storagePrivileges = await StoragePrivileges()
      const categoryFilteredPrivileges = storagePrivileges.filter(
        (priv: any) =>
          priv?.category_ids.includes(categoryFilter?.toLowerCase())
      );
      setPrivileges(categoryFilteredPrivileges)
    }
    setIsSearching(false)
  }

  const handleCategories = async (e: any, name: string) => {
    if (name != '') {
      const storagePrivileges = await StoragePrivileges()

      const filteredPrivileges = storagePrivileges.filter(
        (priv: any) =>
          priv?.shop.toLowerCase().includes(userInput.toLowerCase()) ||
          priv?.title.toLowerCase().includes(userInput.toLowerCase())
      );

      const categoryFilteredPrivileges = filteredPrivileges.filter(
        (priv: any) =>
          priv?.category_ids.includes(name.toLowerCase())
      );
      window.localStorage.setItem("categoryFilter", name)
      setCategoryFilter(name)
      console.log(categoryFilteredPrivileges, 'check here filtered one.....')
      setPrivileges(categoryFilteredPrivileges)
    } else {
      const storagePrivileges = await StoragePrivileges()
      setPrivileges(storagePrivileges)
    }
  }

  useIonViewWillEnter(async () => {
    const storagePrivileges = await StoragePrivileges()
    const storagePrivilegesCategories = await StoragePrivilegesCategories()
    const storageHeader = await StorageHeader()

    const token = await StorageAccessToken()
    const uid = await StorageUser()
    window.localStorage.setItem("categoryFilter", "all")
    setUserInput("")

    if (storagePrivileges === null) {
      setIsLoading(true)
      await getPrivileges(token)
    } else {
      setPrivileges(storagePrivileges)
    }

    if (storagePrivilegesCategories === null) {
      setIsLoading(true)
      await getPrivileges(token)
    } else {
      setPrivilegesCategories(storagePrivilegesCategories)
    }

    if (storageHeader === null) {
      getHeaderSrc(token)
    } else {
      setHeaderSrc(storageHeader)
    }
  });

  Keyboard.addListener('keyboardWillShow', info => {
      if (location?.routeInfo?.pathname?.split("/")[1] === 'privileges') {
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

  return (
    <IonPage>
      <IonHeader className="ion-header">
        {/* <IonToolbar className="ion-toolbar">
            <IonButtons
              slot="end"
              className="ion-margin-horizontal ion-margin-top"
              onClick={() => setShowNotifications(true)}
            >
              <IonIcon
                icon={notificationsOutline}
                className="ion-icon"
                size="large"
              />
            </IonButtons>
          </IonToolbar> */}
        <IonRow class="ion-page-header-sm ion-justify-content-center ion-align-items-center" style={{ backgroundImage: `url(data:/image/jpeg;base64,${headerSrc})` }}>
          <h1
            className="ion-text-3xl ion-text-uppercase ion-font-semibold ion-text-light"
            style={{ wordSpacing: "30px" }}
          >
            <IonText style={{ wordSpacing: "30px" }}>privileges</IonText>
          </h1>
        </IonRow>
        <IonRow className="ion-bg-light ion-w-full">
          <IonRow className="ion-bg-searchbar ion-w-full ion-margin ion-rounded-xl ion-align-items-center">
            <IonCol size="9.5">
              {/* Undefined give error in log -- To Check */}
              <IonSearchbar
                style={{ paddingRight: 0 }}
                placeholder="Cari..."
                showClearButton="never"
                showCancelButton="never"
                value={userInput}
                onIonChange={(e) => handleInputChange(e)}
              ></IonSearchbar>
            </IonCol>
            <IonCol size="2.5">
              <IonButton
                className="ion-w-full"
                color="none"
                id="open-modal"
                expand="block"
              >
                <IonIcon
                  icon={optionsOutline}
                  className="ion-icon ion-w-full"
                  size="large"
                  style={{ color: "#666666" }}
                />
              </IonButton>
            </IonCol>
          </IonRow>
        </IonRow>
      </IonHeader>
      <IonContent>
        <IonRefresher
          style={{ zIndex: 999 }}
          slot="fixed"
          pullFactor={0.5}
          pullMin={100}
          pullMax={200}
          onIonRefresh={handleRefresh}
          className="ion-remove-bg"
        >
          <IonRefresherContent className="ion-remove-bg"></IonRefresherContent>
        </IonRefresher>

        <IonModal
          ref={modal}
          trigger="open-modal"
          initialBreakpoint={0.25}
          breakpoints={[0, 0.25, 0.5, 0.75]}
        >
          <IonContent className="ion-padding">
            {/* <IonSearchbar onClick={() => modal.current?.setCurrentBreakpoint(0.75)} placeholder="Search"></IonSearchbar> */}
            <IonList>
              {privilegesCategories && privilegesCategories.map((value: any, index) => {
                return (
                  <IonItem key={index} onClick={(e) => handleCategories(e, value)} color={categoryFilter === value ? "primary" : ""}>
                    <IonText>{value.toUpperCase()}</IonText>
                  </IonItem>
                )
              })}
              {/* <IonItem>
                <IonText>Fashion</IonText>
              </IonItem>
              <IonItem>
                <IonText>F&B</IonText>
              </IonItem>
              <IonItem>
                <IonText>Beauty</IonText>
              </IonItem>
              <IonItem>
                <IonText>Lifestyle</IonText>
              </IonItem>
              <IonItem>
                <IonText>Kids</IonText>
              </IonItem> */}
            </IonList>
          </IonContent>
        </IonModal>

        <IonList lines="none">
          {!isLoading ? (
            privileges && privileges.map((value: any, index: number) => {
              return (
                <IonItem
                  key={index}
                  className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
                  style={{ display: "block" }}
                  routerLink={`/privileges/${value?.id}`}
                  routerDirection="forward"
                  detail={false}
                >
                  <IonRow>
                    <IonCol size="12">
                      {value?.image && (
                        <IonImg
                          src={`data:/image/jpeg;base64,${value?.image}`}
                          alt={`${value?.shop} Privileges Image`}
                          className="ion-w-full ion-h-auto ion-my-1"
                          onIonImgDidLoad={(e: any) => e.target.classList.add('show')}
                        />
                      )}
                    </IonCol>
                    <IonText className="ion-text-sm ion-mx-3">
                      <p className="ion-m-none ion-font-bold">{value?.shop}</p>
                      <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                        {value.title}
                      </p>
                    </IonText>
                  </IonRow>
                </IonItem>
              )
            })
          ) : (
            <IonItem
              className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
              style={{ display: "block" }}
            >
              <IonRow className="ion-w-full">
                <IonCol size="12">
                  <IonSkeletonText animated={true} className="ion-h-36 ion-w-full ion-rounded-lg"></IonSkeletonText>
                </IonCol>
                <IonText className="ion-text-sm ion-mx-3">
                  <p className="ion-m-none ion-font-bold">
                    <IonSkeletonText animated={true} className="ion-h-4 ion-w-20 ion-rounded-md"></IonSkeletonText>
                  </p>
                  <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                    <IonSkeletonText animated={true} className="ion-h-4 ion-w-36 ion-rounded-md "></IonSkeletonText>
                  </p>
                </IonText>
              </IonRow>
            </IonItem>
          )}

          {/* filteredPrivileges && filteredPrivileges.map((value: any, index: number) => {
            console.log(filteredPrivileges)
              return (
          <IonItem
            key={index}
            className="ion-my-2 ion-mb-3 ion-mb-3 pe-4"
            style={{ display: "block" }}
          >
            <IonRow>
              <IonCol size="12">
                <IonImg
                  src={`data:/image/jpeg;base64,${value?.image}`}
                  alt={`${value?.shop} Privileges Image`}
                  className="ion-w-full ion-h-auto ion-my-1"
                />
              </IonCol>
              <IonText className="ion-text-sm ion-mx-3">
                <p className="ion-m-none ion-font-bold">{value?.shop}</p>
                <p className="ion-m-none" style={{ color: "#A7A7A7" }}>
                  {value.title}
                </p>
              </IonText>
            </IonRow>
          </IonItem>
          )
            }) */}

        </IonList>
        <IonLoading isOpen={isSearching} duration={3000} spinner="circles" onIonLoadingWillPresent={handleSearching} />

      </IonContent>
    </IonPage>
  );
};

export default PrivilegesPage;
