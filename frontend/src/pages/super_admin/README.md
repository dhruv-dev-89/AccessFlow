import React, { useState } from "react";
export default function Settings(){
 const [form,setForm]=useState({name:"TechCorp",email:"admin@techcorp.com",phone:"+91 98765 43210",description:"Technology and software development organization."});
 const update=(key,value)=>setForm(prev=>({...prev,[key]:value}));
 return <div className="min-h-screen space-y-7 bg-gray-50 p-5 md:p-7">
  <div><h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Organization Settings</h1><p className="mt-1 text-sm text-gray-500">Manage your organization's profile and contact information.</p></div>
  <section className="max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold text-gray-900">Organization Profile</h2><p className="mt-1 text-sm text-gray-500">Only organization administrators should update these details.</p>
   <div className="mt-6 space-y-5">{[["name","Organization Name"],["email","Contact Email"],["phone","Contact Number"]].map(([key,label])=><label key={key} className="block"><span className="mb-2 block text-sm font-medium text-gray-700">{label}</span><input value={form[key]} onChange={e=>update(key,e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></label>)}
   <label className="block"><span className="mb-2 block text-sm font-medium text-gray-700">Description</span><textarea rows={4} value={form.description} onChange={e=>update("description",e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></label>
   <div className="flex justify-end"><button onClick={()=>alert("UI only: connect this form to your organization update API.")} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Save Changes</button></div></div>
  </section>
 </div>
}
