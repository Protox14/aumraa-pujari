import React from 'react'
import { FloatingInput } from '../../components/floatingInput/floatingInput'
import { useState } from 'react'
import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'

const Form = () => {
    const [formData, setFormData] = useState({
        customer_name: "",
        customer_birth_place: "",
        customer_birth_time: "",
        customer_birth_year: ""
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    return (
        <>
            <PageMeta title="Forms" description="Forms" />
            <PageBreadcrumb pageTitle="Forms" />
            <div className="mt-6 border rounded-xl p-6 bg-white mb-8 shadow-sm">
                <h3 className="text-xl font-bold text-[#175C52] mb-6">
                    Customer Form Fields
                </h3>

                <div className="grid md:grid-cols-2 gap-6">
                    <FloatingInput
                        label="Name"
                        type="text"
                        name="customer_name"
                        value={formData.customer_name}
                        onChange={handleChange}
                        error={errors.customer_name}
                    />
                    <FloatingInput
                        label="Birth Place"
                        type="text"
                        name="customer_birth_place"
                        value={formData.customer_birth_place}
                        onChange={handleChange}
                        error={errors.customer_birth_place}
                    />
                    <FloatingInput
                        label="Birth Time"
                        type="time"
                        name="customer_birth_time"
                        value={formData.customer_birth_time}
                        onChange={handleChange}
                        error={errors.customer_birth_time}
                    />
                    <FloatingInput
                        label="Birth Year"
                        type="text"
                        name="customer_birth_year"
                        value={formData.customer_birth_year}
                        onChange={handleChange}
                        error={errors.customer_birth_year}
                    />
                </div>
            </div>
        </>
    )
}

export default Form
