import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import CropListForm from "../../components/form/form-elements/CropListForm";

import PageMeta from "../../components/common/PageMeta";

export default function CropListMasterElement() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements  Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Create" />
      <div >
        <div className="space-y-6">
          <CropListForm />
          </div>
      </div>
    </div>
  );
}
