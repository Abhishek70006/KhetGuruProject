import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import CropQuestionCategoryForm from "../../components/form/form-elements/CropQuestionCategoryForm";

import PageMeta from "../../components/common/PageMeta";

export default function CropQuestionCategoryF() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements  Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Create" />
      <div>
        <div className="space-y-6">
          <CropQuestionCategoryForm />
        </div>
      </div>
    </div>
  );
}
