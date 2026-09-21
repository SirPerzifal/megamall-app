import {
    IonItem,
    IonSkeletonText,
} from "@ionic/react";

const DirectorySkeleton: React.FC = () => {
return (
    <IonItem className="ion-margin-vertical ion-categories-item">
        <IonSkeletonText animated={true} className="ion-h-40 ion-rounded-2xl"></IonSkeletonText>
    </IonItem>
);
};

export default DirectorySkeleton;