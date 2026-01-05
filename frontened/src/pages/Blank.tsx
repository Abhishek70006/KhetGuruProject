// // UserCropQA.tsx
// import React, { useEffect, useState } from "react";
// import axios from "axios";

// // Types
// interface Crop {
//   Crop_list_ID: number;
//   Crop_Name: string;
// }

// interface Category {
//   Crop_QuestionCategory_ID: number;
//   Crop_Category_Name: string;
// }

// interface QA {
//   Crop_QuestionAnswer_ID: number;
//   Crop_list_ID: number;
//   Crop_QuestionCategory_ID: number;
//   Question_Text: string;
//   Answer_Text: string;
//   ImageUrl?: string;
//   VideoUrl?: string;
// }

// export default function UserCropQA() {
//   const [crops, setCrops] = useState<Crop[]>([]);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [qas, setQAs] = useState<QA[]>([]);

//   const [selectedCrop, setSelectedCrop] = useState<number | "">("");
//   const [selectedCategory, setSelectedCategory] = useState<number | "">("");

//   // ✅ Fetch crops from CropMaster
//   useEffect(() => {
//     axios
//       .get("http://localhost:4000/api/getAllActiveCropMaster")
//       .then((res) => {
//         setCrops(res.data.data || []);
//       })
//       .catch((err) => console.error("Error fetching crops:", err));
//   }, []);

//   // // ✅ Fetch categories when crop changes
//   // useEffect(() => {
//   //   if (selectedCrop) {
//   //     axios
//   //       .post("http://localhost:4000/api/getAllCropQuestionCategories", {
//   //         Crop_list_ID: selectedCrop,
//   //       })
//   //       .then((res) => {
//   //         setCategories(res.data.data || []);
//   //       })
//   //       .catch((err) => console.error("Error fetching categories:", err));

//   //     setQAs([]);
//   //     setSelectedCategory("");
//   //   } else {
//   //     setCategories([]);
//   //     setQAs([]);
//   //     setSelectedCategory("");
//   //   }
//   // }, [selectedCrop]);
//   // ✅ Fetch categories when crop changes
//   // ✅ Fetch categories when crop changes
//   useEffect(() => {
//     if (selectedCrop) {
//       axios
//         .post("http://localhost:4000/api/getAllCropQuestionCategories", {
//           Crop_list_ID: selectedCrop,
//         })
//         .then((res) => {
//           const data = res.data.data || [];

//           // Duplicate remove karna by Crop_Category_Name
//           const uniqueCategories: Category[] = Array.from(
//             new Map(
//               data.map((c: any) => [
//                 c.CropCategory?.Crop_Category_Name, // key = category name
//                 {
//                   Crop_QuestionCategory_ID: c.Crop_QuestionCategory_ID,
//                   Crop_Category_Name:
//                     c.CropCategory?.Crop_Category_Name || "Unknown",
//                 },
//               ])
//             ).values()
//           );

//           setCategories(uniqueCategories);
//         })
//         .catch((err) => console.error("Error fetching categories:", err));

//       setQAs([]);
//       setSelectedCategory("");
//     } else {
//       setCategories([]);
//       setQAs([]);
//       setSelectedCategory("");
//     }
//   }, [selectedCrop]);

//   // ✅ Fetch QAs when both crop & category are selected
//   useEffect(() => {
//     if (selectedCrop && selectedCategory) {
//       axios
//         .post("http://localhost:4000/api/getQuestionAnswersMaster", {
//           Crop_list_ID: selectedCrop,
//           Crop_QuestionCategory_ID: selectedCategory,
//           page: 1,
//           limit: 1000,
//         })
//         .then((res) => {
//           setQAs(res.data.data || []);
//         })
//         .catch((err) => console.error("Error fetching QAs:", err));
//     } else {
//       setQAs([]);
//     }
//   }, [selectedCrop, selectedCategory]);

//   return (
//     <div className="p-4 max-w-3xl mx-auto">
//       <h2 className="text-2xl font-bold mb-4">Crop Q&A Viewer</h2>

//       {/* Crop Dropdown */}
//       <div className="mb-4">
//         <label className="block mb-1 font-semibold">Select Crop:</label>
//         <select
//           className="border p-2 w-full"
//           value={selectedCrop}
//           onChange={(e) => {
//             const val = e.target.value;
//             setSelectedCrop(val ? Number(val) : "");
//           }}
//         >
//           <option value="">-- Select Crop --</option>
//           {crops.map((crop) => (
//             <option key={crop.Crop_list_ID} value={crop.Crop_list_ID}>
//               {crop.Crop_Name}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Category Dropdown */}
//       {categories.length > 0 && (
//         <div className="mb-4">
//           <label className="block mb-1 font-semibold">Select Category:</label>
//           <select
//             className="border p-2 w-full"
//             value={selectedCategory}
//             onChange={(e) => {
//               const val = e.target.value;
//               setSelectedCategory(val ? Number(val) : "");
//             }}
//           >
//             <option value="">-- Select Category --</option>
//             {categories.map((cat) => (
//               <option
//                 key={cat.Crop_QuestionCategory_ID}
//                 value={cat.Crop_QuestionCategory_ID}
//               >
//                 {cat.Crop_Category_Name}
//               </option>
//             ))}
//           </select>
//         </div>
//       )}

//       {/* Questions & Answers */}
//       {qas.length > 0 ? (
//         <div className="mt-6">
//           <h3 className="text-xl font-semibold mb-2">Questions & Answers:</h3>
//           <div className="space-y-4">
//             {qas.map((qa) => (
//               <div
//                 key={qa.Crop_QuestionAnswer_ID}
//                 className="border p-3 rounded shadow"
//               >
//                 <p className="font-semibold">Q: {qa.Question_Text}</p>
//                 <p>A: {qa.Answer_Text}</p>
//                 {qa.ImageUrl && (
//                   <img src={qa.ImageUrl} alt="QA" className="mt-2 max-h-40" />
//                 )}
//                 {qa.VideoUrl && (
//                   <video controls className="mt-2 max-h-40 w-full">
//                     <source src={qa.VideoUrl} type="video/mp4" />
//                   </video>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       ) : selectedCategory ? (
//         <p className="mt-4 text-gray-600">No Q&A found for this selection.</p>
//       ) : null}
//     </div>
//   );
// }
