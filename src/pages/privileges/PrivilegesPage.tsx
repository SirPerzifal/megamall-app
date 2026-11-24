import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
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
  IonTitle,
  IonToolbar,
  RefresherEventDetail,
  SearchbarCustomEvent,
  useIonViewWillEnter,
} from "@ionic/react";
import {
  closeOutline,
  optionsOutline,
} from "ionicons/icons";
import { useRef, useState } from "react";
import "./PrivilegesPage.css";
import useStorage from "../../hooks/useStorage";
import { postRequest } from "../../service/axios-api";
import { setBottomNavigationVisible } from "../../components/KeyboardFabController";

const DEFAULT_PRIVILEGES_CATEGORIES = ["Semua", "Fashion", "F&B", "Beauty", "Lifestyle", "Kids"];

const PrivilegesPage: React.FC = () => {
  const { StorageAccessToken, setStorageHeader, StorageHeader, setStoragePrivileges, StoragePrivileges, StoragePrivilegesCategories, setStoragePrivilegesCategories, StorageCategories, setStorageCategories } = useStorage

  const modal = useRef<HTMLIonModalElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [privileges, setPrivileges] = useState<Array<object>>([])
  const [privilegesCategories, setPrivilegesCategories] = useState<Array<string>>(DEFAULT_PRIVILEGES_CATEGORIES)
  const [userInput, setUserInput] = useState<string>('')
  const [isSearching, setIsSearching] = useState<boolean>(false)
  const [categoryFilter, setCategoryFilter] = useState(window.localStorage.getItem("categoryFilter"))
  const [headerSrc, setHeaderSrc] = useState<string | undefined>('')

  const getCategories = async (token?: string | null) => {
    try {
      const activeToken = token || (await StorageAccessToken());
      if (activeToken) {
        const data = { access_token: activeToken };
        const res = await postRequest('/ecommerce-categories?parent=shop&type=main', data);
        const list = res?.data?.result?.data;
        if (Array.isArray(list) && list.length > 0) {
          setStorageCategories(list);
          const names = list.map((item: any) => item.name).filter(Boolean);
          const formatted = [
            "Semua",
            ...names.filter((n: string) => n.toLowerCase() !== "all" && n.toLowerCase() !== "semua"),
          ];
          setPrivilegesCategories(formatted);
          setStoragePrivilegesCategories(formatted);
        }
      }
    } catch (err: any) {
      console.log(err);
    }
  };

  const getHeaderSrc = async (token?: string | null) => {
    try {
      const activeToken = token || (await StorageAccessToken());
      if (activeToken) {
        const data = {
          access_token: activeToken
        };
        const res = await postRequest('/main-banner', data);
        const banner = res?.data?.result?.banner;
        if (banner) {
          setHeaderSrc(banner);
          setStorageHeader(banner);
        }
      }
    } catch (err: any) {
      console.log(err);
    }
  };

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

  const extractCategories = (list: any[], apiCategories?: any[]) => {
    const listCategories = (list || []).flatMap((p: any) =>
      Array.isArray(p?.category_ids) ? p.category_ids : []
    );
    const combined = Array.from(
      new Set(
        [
          ...(Array.isArray(apiCategories) ? apiCategories : []),
          ...listCategories,
        ].filter((c): c is string => typeof c === "string" && c.trim() !== "")
      )
    );
    if (combined.length === 0) {
      return DEFAULT_PRIVILEGES_CATEGORIES;
    }
    return ["Semua", ...combined.filter((c) => c.toLowerCase() !== "all" && c.toLowerCase() !== "semua")];
  };

  const getPrivileges = async (token: string) => {
    if (token != '') {
      try {
        const data = {
          access_token: token,
        }
        const res = await postRequest('/privileges', data)
        if (res) {
          const list = res?.data?.result?.data || [];
          const apiCat = res?.data?.result?.category;
          const mergedCat = extractCategories(list, apiCat);
          setPrivileges(list);
          setStoragePrivileges(list);
          setPrivilegesCategories(mergedCat);
          setStoragePrivilegesCategories(mergedCat);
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

  const applyPrivilegeFilters = (
    list: Array<any>,
    category: string | null,
    query: string
  ) => {
    const q = query.trim().toLowerCase();
    const cat = (category || "all").toLowerCase();
    return list.filter((priv: any) => {
      const matchesCategory =
        cat === "all" ||
        cat === "semua" ||
        (Array.isArray(priv?.category_ids) &&
          priv.category_ids.map((c: string) => String(c).toLowerCase()).includes(cat));
      const matchesQuery =
        !q ||
        String(priv?.shop ?? "").toLowerCase().includes(q) ||
        String(priv?.title ?? "").toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  };

  const handleSearching = async () => {
    const storagePrivileges = (await StoragePrivileges()) ?? []
    setPrivileges(applyPrivilegeFilters(storagePrivileges, categoryFilter, userInput))
    setIsSearching(false)
  }

  const handleCategories = async (name: string) => {
    const storagePrivileges = (await StoragePrivileges()) ?? []
    const nextCategory = name.toLowerCase() === "semua" ? "all" : name
    window.localStorage.setItem("categoryFilter", nextCategory)
    setCategoryFilter(nextCategory)
    setPrivileges(applyPrivilegeFilters(storagePrivileges, nextCategory, userInput))
    modal.current?.dismiss()
  }

  useIonViewWillEnter(async () => {
    setBottomNavigationVisible(true);
    const token = await StorageAccessToken()
    const storagePrivileges = await StoragePrivileges()
    const storagePrivilegesCategories = await StoragePrivilegesCategories()
    const cachedCategories = await StorageCategories()
    const storageHeader = await StorageHeader()

    window.localStorage.setItem("categoryFilter", "all")
    setUserInput("")
    setCategoryFilter("all")

    if (cachedCategories && Array.isArray(cachedCategories) && cachedCategories.length > 0) {
      const names = cachedCategories.map((item: any) => item.name).filter(Boolean);
      const formatted = [
        "Semua",
        ...names.filter((n: string) => n.toLowerCase() !== "all" && n.toLowerCase() !== "semua"),
      ];
      setPrivilegesCategories(formatted);
    } else if (storagePrivilegesCategories && storagePrivilegesCategories.length > 0) {
      const formatted = storagePrivilegesCategories.includes("Semua")
        ? storagePrivilegesCategories
        : ["Semua", ...storagePrivilegesCategories.filter((c: string) => c.toLowerCase() !== "all" && c.toLowerCase() !== "semua")];
      setPrivilegesCategories(formatted);
    } else {
      setPrivilegesCategories(DEFAULT_PRIVILEGES_CATEGORIES);
    }

    if (!storagePrivileges || storagePrivileges.length === 0) {
      setIsLoading(true);
      await getPrivileges(token);
    } else {
      setPrivileges(storagePrivileges);
      setIsLoading(false);
      getPrivileges(token);
    }

    getCategories(token);

    if (storageHeader) {
      setHeaderSrc(storageHeader);
    }
    getHeaderSrc(token);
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
        <IonRow class="ion-page-header-sm ion-justify-content-center ion-align-items-center" style={headerSrc ? { backgroundImage: `url(data:image/jpeg;base64,${headerSrc})` } : undefined}>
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
                expand="block"
                onClick={() => modal.current?.present()}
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
          initialBreakpoint={0.4}
          breakpoints={[0, 0.4, 0.7]}
          handleBehavior="cycle"
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle className="ion-text-sm ion-font-semibold">Filter Kategori</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => modal.current?.dismiss()}>
                  <IonIcon icon={closeOutline} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonList lines="full">
              {(privilegesCategories.length > 0 ? privilegesCategories : DEFAULT_PRIVILEGES_CATEGORIES).map((value: string, index: number) => {
                const isSelected =
                  categoryFilter === value.toLowerCase() ||
                  (value.toLowerCase() === "semua" && (categoryFilter === "all" || !categoryFilter));
                return (
                  <IonItem
                    key={index}
                    button
                    onClick={() => handleCategories(value)}
                    color={isSelected ? "light" : undefined}
                  >
                    <IonLabel className={isSelected ? "ion-font-bold" : undefined}>
                      {value.toUpperCase()}
                    </IonLabel>
                  </IonItem>
                );
              })}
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
                          src={`data:image/jpeg;base64,${value?.image}`}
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
                  src={`data:image/jpeg;base64,${value?.image}`}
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
