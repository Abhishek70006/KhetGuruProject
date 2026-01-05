import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import PopMasterTableOne from "../../components/tables/BasicTables/PopMasterTableOne";

export default function PopMasterTable() {
  return (
    <>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js POP Master Table Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="List" />
      <div className="space-y-6">
        <ComponentCard title="POP Master List">
          <PopMasterTableOne />
        </ComponentCard>
      </div>
    </>
  );
}
