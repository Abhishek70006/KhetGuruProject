import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import PageMeta from "../../components/common/PageMeta";
import UserForm from "../../components/form/form-elements/UserForm";

export default function UserElement() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements  Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Create" />
      <div >
        <div className="space-y-6">
          <UserForm />
          </div>
      </div>
    </div>
  );
}
