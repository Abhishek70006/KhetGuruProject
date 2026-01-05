import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import PageMeta from "../../components/common/PageMeta";
import CropStagesMaster from "../../components/form/form-elements/CropStagesMaster";

export default function CropStagesMasterF() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements  Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Create" />
      <div>
        <div className="space-y-6">
          <CropStagesMaster />
        </div>
      </div>
    </div>
  );
}
