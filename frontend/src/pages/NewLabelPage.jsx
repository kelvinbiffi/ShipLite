import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateLabel } from '../hooks/useLabels'
import { useSavedAddresses } from '../hooks/useSavedAddresses'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'
import Select from '../components/Select'
import Stepper from '../components/Stepper'
import CollapsibleSection from '../components/CollapsibleSection'

export default function NewLabelPage() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    from_name: '',
    from_street1: '',
    from_street2: '',
    from_city: '',
    from_state: '',
    from_zip: '',
    to_name: '',
    to_street1: '',
    to_street2: '',
    to_city: '',
    to_state: '',
    to_zip: '',
    weight_oz: '',
    length_in: '',
    width_in: '',
    height_in: '',
    save_from_address: false,
    save_to_address: false,
    from_address_label: '',
    to_address_label: '',
  })
  const [errors, setErrors] = useState({})
  const [openSections, setOpenSections] = useState({ 1: true, 2: false, 3: false, 4: false })

  // React Query hooks
  const { data: savedAddressesData, isLoading: loadingAddresses } = useSavedAddresses()
  const savedAddresses = savedAddressesData || { from: [], to: [], all: [] }
  const createLabelMutation = useCreateLabel()
  const loading = createLabelMutation.isPending

  const steps = [
    { id: 1, title: 'From Address' },
    { id: 2, title: 'To Address' },
    { id: 3, title: 'Package Details' },
    { id: 4, title: 'Review & Confirm' },
  ]

  const handleSelectSavedAddress = (address, type) => {
    const prefix = type === 'from' ? 'from_' : 'to_'
    setFormData({
      ...formData,
      [`${prefix}name`]: address.name,
      [`${prefix}street1`]: address.street1,
      [`${prefix}street2`]: address.street2 || '',
      [`${prefix}city`]: address.city,
      [`${prefix}state`]: address.state,
      [`${prefix}zip`]: address.zip,
    })
  }

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: null })
    }
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    if (step === 1) {
      if (!formData.from_name) newErrors.from_name = ['Name is required']
      if (!formData.from_street1) newErrors.from_street1 = ['Street address is required']
      if (!formData.from_city) newErrors.from_city = ['City is required']
      if (!formData.from_state || formData.from_state.length !== 2) newErrors.from_state = ['State must be 2 letters']
      if (!formData.from_zip || formData.from_zip.length !== 5) newErrors.from_zip = ['ZIP code must be 5 digits']
    } else if (step === 2) {
      if (!formData.to_name) newErrors.to_name = ['Name is required']
      if (!formData.to_street1) newErrors.to_street1 = ['Street address is required']
      if (!formData.to_city) newErrors.to_city = ['City is required']
      if (!formData.to_state || formData.to_state.length !== 2) newErrors.to_state = ['State must be 2 letters']
      if (!formData.to_zip || formData.to_zip.length !== 5) newErrors.to_zip = ['ZIP code must be 5 digits']
    } else if (step === 3) {
      if (!formData.weight_oz || parseFloat(formData.weight_oz) <= 0) {
        newErrors.weight_oz = ['Weight is required and must be greater than 0']
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 4) {
        // Accordion behavior: close all sections and open only the next one
        const newSections = { 1: false, 2: false, 3: false, 4: false }
        newSections[currentStep + 1] = true
        setOpenSections(newSections)
        setCurrentStep(currentStep + 1)
      }
    }
  }

  const handleStepClick = (stepNumber) => {
    // Prevent clicking steps when loading (except step 4)
    if (loading && stepNumber !== 4) {
      return
    }
    // Only allow clicking if all previous steps are completed
    if (canOpenStep(stepNumber)) {
      setCurrentStep(stepNumber)
      // Accordion behavior: close all sections and open only the clicked one
      const newSections = { 1: false, 2: false, 3: false, 4: false }
      newSections[stepNumber] = true
      setOpenSections(newSections)
    }
  }

  const canOpenStep = (step) => {
    // If loading (submitting), only allow step 4 (review) to be open
    if (loading) {
      return step === 4
    }
    // Step 1 can always be opened
    if (step === 1) return true
    // For other steps, all previous steps must be completed
    for (let i = 1; i < step; i++) {
      if (!isStepCompleted(i)) {
        return false
      }
    }
    return true
  }

  const toggleSection = (step) => {
    // Prevent toggling sections when loading
    if (loading && step !== 4) {
      return
    }
    
    const newOpenState = !openSections[step]
    // Accordion behavior: only one section open at a time
    if (newOpenState) {
      // Check if this step can be opened
      if (!canOpenStep(step)) {
        return // Don't open if previous steps aren't completed
      }
      // Close all sections and open only the clicked one
      const newSections = { 1: false, 2: false, 3: false, 4: false }
      newSections[step] = true
      setOpenSections(newSections)
      // If opening a section, also set it as current step
      setCurrentStep(step)
    } else {
      // If closing, just close this section (but not if loading)
      if (!loading) {
        setOpenSections({ ...openSections, [step]: false })
      }
    }
  }

  const getFromAddressSummary = () => {
    if (!formData.from_name) return 'Not completed'
    return `${formData.from_name}, ${formData.from_city || ''}, ${formData.from_state || ''} ${formData.from_zip || ''}`
  }

  const getToAddressSummary = () => {
    if (!formData.to_name) return 'Not completed'
    return `${formData.to_name}, ${formData.to_city || ''}, ${formData.to_state || ''} ${formData.to_zip || ''}`
  }

  const getPackageSummary = () => {
    if (!formData.weight_oz) return 'Not completed'
    const dims = []
    if (formData.length_in) dims.push(`L:${formData.length_in}"`)
    if (formData.width_in) dims.push(`W:${formData.width_in}"`)
    if (formData.height_in) dims.push(`H:${formData.height_in}"`)
    return `Weight: ${formData.weight_oz} oz${dims.length > 0 ? ` | ${dims.join(', ')}` : ''}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1)
      if (!validateStep(1)) setCurrentStep(1)
      else if (!validateStep(2)) setCurrentStep(2)
      else if (!validateStep(3)) setCurrentStep(3)
      return
    }

    const payload = {
      ...formData,
      from_state: formData.from_state.toUpperCase(),
      to_state: formData.to_state.toUpperCase(),
      weight_oz: parseFloat(formData.weight_oz),
      length_in: formData.length_in ? parseFloat(formData.length_in) : null,
      width_in: formData.width_in ? parseFloat(formData.width_in) : null,
      height_in: formData.height_in ? parseFloat(formData.height_in) : null,
      save_from_address: formData.save_from_address,
      save_to_address: formData.save_to_address,
      from_address_label: formData.from_address_label,
      to_address_label: formData.to_address_label,
    }

    createLabelMutation.mutate(payload, {
      onSuccess: () => {
        // Lock all sections except step 4 (review) during navigation
        setOpenSections({ 1: false, 2: false, 3: false, 4: true })
        setCurrentStep(4)
        // Navigate after a brief delay to show success state
        setTimeout(() => {
          navigate('/labels')
        }, 1500)
      },
      onError: (error) => {
        if (error.response?.status === 422) {
          const errorData = error.response.data.errors || {}
          setErrors(errorData)
          // Go to the first step with errors
          if (errorData.from_name || errorData.from_street1 || errorData.from_city || errorData.from_state || errorData.from_zip) {
            setCurrentStep(1)
            setOpenSections({ 1: true, 2: false, 3: false, 4: false })
          } else if (errorData.to_name || errorData.to_street1 || errorData.to_city || errorData.to_state || errorData.to_zip) {
            setCurrentStep(2)
            setOpenSections({ 1: false, 2: true, 3: false, 4: false })
          } else if (errorData.weight_oz || errorData.length_in || errorData.width_in || errorData.height_in) {
            setCurrentStep(3)
            setOpenSections({ 1: false, 2: false, 3: true, 4: false })
          }
        } else {
          setErrors({
            general: error.response?.data?.message || 'Failed to create label. Please try again.',
          })
        }
      },
    })
  }

  const isStepCompleted = (step) => {
    if (step === 1) {
      return formData.from_name && formData.from_street1 && formData.from_city && 
             formData.from_state?.length === 2 && formData.from_zip?.length === 5
    } else if (step === 2) {
      return formData.to_name && formData.to_street1 && formData.to_city && 
             formData.to_state?.length === 2 && formData.to_zip?.length === 5
    } else if (step === 3) {
      return formData.weight_oz && parseFloat(formData.weight_oz) > 0
    }
    return false
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Create New Shipping Label</h2>
        <p className="text-gray-600">
          Follow the steps below to generate a USPS shipping label.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          {errors.general && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg">
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="font-medium">{errors.general}</p>
              </div>
            </div>
          )}

          <Stepper 
            steps={steps} 
            currentStep={currentStep} 
            onStepClick={handleStepClick}
            canOpenStep={canOpenStep}
            disabled={loading}
          />

          {/* Step 1: From Address */}
          <CollapsibleSection
            title="From Address"
            isOpen={openSections[1]}
            onToggle={() => toggleSection(1)}
            summary={getFromAddressSummary()}
            stepNumber={1}
            isCompleted={isStepCompleted(1) && currentStep > 1}
            canOpen={canOpenStep(1)}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-end mb-2">
                {savedAddresses.from.length > 0 && (
                  <Select
                    options={savedAddresses.from.map(addr => ({
                      value: addr.id,
                      label: addr.label || `${addr.name}, ${addr.city}, ${addr.state}`
                    }))}
                    placeholder="Select saved address..."
                    disabled={loading || loadingAddresses}
                    onChange={(e) => {
                      if (e.target.value) {
                        const address = savedAddresses.from.find(a => a.id === parseInt(e.target.value))
                        if (address) handleSelectSavedAddress(address, 'from')
                      } else {
                        setFormData(prev => ({
                          ...prev,
                          from_name: '',
                          from_street1: '',
                          from_street2: '',
                          from_city: '',
                          from_state: '',
                          from_zip: '',
                        }))
                      }
                    }}
                    className="text-sm w-64"
                  />
                )}
                {savedAddresses.from.length === 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('/addresses')}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Add saved address</span>
                  </button>
                )}
              </div>
              <Input
                label="Name"
                required
                value={formData.from_name}
                onChange={(e) => handleChange('from_name', e.target.value)}
                error={errors.from_name?.[0]}
                disabled={loading}
              />
              <Input
                label="Street Address"
                required
                disabled={loading}
                value={formData.from_street1}
                onChange={(e) => handleChange('from_street1', e.target.value)}
                error={errors.from_street1?.[0]}
              />
              <Input
                label="Street Address 2 (optional)"
                value={formData.from_street2}
                onChange={(e) => handleChange('from_street2', e.target.value)}
                error={errors.from_street2?.[0]}
                disabled={loading}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  required
                  disabled={loading}
                  value={formData.from_city}
                  onChange={(e) => handleChange('from_city', e.target.value)}
                  error={errors.from_city?.[0]}
                />
                <Input
                  label="State (2 letters)"
                  required
                  maxLength={2}
                  placeholder="CA"
                  disabled={loading}
                  value={formData.from_state}
                  onChange={(e) => handleChange('from_state', e.target.value.toUpperCase())}
                  error={errors.from_state?.[0]}
                />
              </div>
              <Input
                label="ZIP Code (5 digits)"
                required
                maxLength={5}
                pattern="[0-9]{5}"
                disabled={loading}
                value={formData.from_zip}
                onChange={(e) => handleChange('from_zip', e.target.value.replace(/\D/g, '').slice(0, 5))}
                error={errors.from_zip?.[0]}
              />
              <div className="pt-4 border-t border-gray-200">
                <label className={`flex items-center group ${loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                  <input
                    type="checkbox"
                    checked={formData.save_from_address}
                    onChange={(e) => handleChange('save_from_address', e.target.checked)}
                    disabled={loading}
                    className={`w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  />
                  <span className="ml-2 text-sm text-gray-700 group-hover:text-gray-900">Save this address for future labels</span>
                </label>
                {formData.save_from_address && (
                  <div className="mt-3 ml-6">
                    <Input
                      label="Label (optional)"
                      placeholder="e.g., Home, Office"
                      disabled={loading}
                      value={formData.from_address_label}
                      onChange={(e) => handleChange('from_address_label', e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end pt-4">
                <Button type="button" onClick={handleNext} disabled={!isStepCompleted(1) || loading}>
                  Next: To Address →
                </Button>
              </div>
            </div>
          </CollapsibleSection>

          {/* Step 2: To Address */}
          <CollapsibleSection
            title="To Address"
            isOpen={openSections[2]}
            onToggle={() => toggleSection(2)}
            summary={getToAddressSummary()}
            stepNumber={2}
            isCompleted={isStepCompleted(2) && currentStep > 2}
            canOpen={canOpenStep(2)}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-end mb-2">
                {savedAddresses.to.length > 0 && (
                  <Select
                    options={savedAddresses.to.map(addr => ({
                      value: addr.id,
                      label: addr.label || `${addr.name}, ${addr.city}, ${addr.state}`
                    }))}
                    placeholder="Select saved address..."
                    disabled={loading || loadingAddresses}
                    onChange={(e) => {
                      if (e.target.value) {
                        const address = savedAddresses.to.find(a => a.id === parseInt(e.target.value))
                        if (address) handleSelectSavedAddress(address, 'to')
                      } else {
                        setFormData(prev => ({
                          ...prev,
                          to_name: '',
                          to_street1: '',
                          to_street2: '',
                          to_city: '',
                          to_state: '',
                          to_zip: '',
                        }))
                      }
                    }}
                    className="text-sm w-64"
                  />
                )}
                {savedAddresses.to.length === 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('/addresses')}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Add saved address</span>
                  </button>
                )}
              </div>
              <Input
                label="Name"
                required
                value={formData.to_name}
                onChange={(e) => handleChange('to_name', e.target.value)}
                error={errors.to_name?.[0]}
                disabled={loading}
              />
              <Input
                label="Street Address"
                required
                disabled={loading}
                value={formData.to_street1}
                onChange={(e) => handleChange('to_street1', e.target.value)}
                error={errors.to_street1?.[0]}
              />
              <Input
                label="Street Address 2 (optional)"
                disabled={loading}
                value={formData.to_street2}
                onChange={(e) => handleChange('to_street2', e.target.value)}
                error={errors.to_street2?.[0]}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  required
                  disabled={loading}
                  value={formData.to_city}
                  onChange={(e) => handleChange('to_city', e.target.value)}
                  error={errors.to_city?.[0]}
                />
                <Input
                  label="State (2 letters)"
                  required
                  maxLength={2}
                  placeholder="NY"
                  disabled={loading}
                  value={formData.to_state}
                  onChange={(e) => handleChange('to_state', e.target.value.toUpperCase())}
                  error={errors.to_state?.[0]}
                />
              </div>
              <Input
                label="ZIP Code (5 digits)"
                required
                maxLength={5}
                pattern="[0-9]{5}"
                disabled={loading}
                value={formData.to_zip}
                onChange={(e) => handleChange('to_zip', e.target.value.replace(/\D/g, '').slice(0, 5))}
                error={errors.to_zip?.[0]}
              />
              <div className="pt-4 border-t border-gray-200">
                <label className={`flex items-center group ${loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                  <input
                    type="checkbox"
                    checked={formData.save_to_address}
                    onChange={(e) => handleChange('save_to_address', e.target.checked)}
                    disabled={loading}
                    className={`w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  />
                  <span className="ml-2 text-sm text-gray-700 group-hover:text-gray-900">Save this address for future labels</span>
                </label>
                {formData.save_to_address && (
                  <div className="mt-3 ml-6">
                    <Input
                      label="Label (optional)"
                      placeholder="e.g., Customer, Warehouse"
                      disabled={loading}
                      value={formData.to_address_label}
                      onChange={(e) => handleChange('to_address_label', e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-between pt-4">
                <Button type="button" variant="secondary" onClick={() => {
                  setOpenSections({ 1: true, 2: false, 3: false, 4: false })
                  setCurrentStep(1)
                }} disabled={loading}>
                  ← Back to From Address
                </Button>
                <Button type="button" onClick={handleNext} disabled={!isStepCompleted(2) || loading}>
                  Next: Package Details →
                </Button>
              </div>
            </div>
          </CollapsibleSection>

          {/* Step 3: Package Details */}
          <CollapsibleSection
            title="Package Details"
            isOpen={openSections[3]}
            onToggle={() => toggleSection(3)}
            summary={getPackageSummary()}
            stepNumber={3}
            isCompleted={isStepCompleted(3) && currentStep > 3}
            canOpen={canOpenStep(3)}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Weight (oz)"
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={formData.weight_oz}
                  onChange={(e) => handleChange('weight_oz', e.target.value)}
                  error={errors.weight_oz?.[0]}
                />
                <Input
                  label="Length (inches, optional)"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.length_in}
                  onChange={(e) => handleChange('length_in', e.target.value)}
                  error={errors.length_in?.[0]}
                />
                <Input
                  label="Width (inches, optional)"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.width_in}
                  onChange={(e) => handleChange('width_in', e.target.value)}
                  error={errors.width_in?.[0]}
                />
                <Input
                  label="Height (inches, optional)"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.height_in}
                  onChange={(e) => handleChange('height_in', e.target.value)}
                  error={errors.height_in?.[0]}
                />
              </div>
              <div className="flex justify-between pt-4">
                <Button type="button" variant="secondary" onClick={() => {
                  setOpenSections({ 1: false, 2: true, 3: false, 4: false })
                  setCurrentStep(2)
                }}>
                  ← Back to To Address
                </Button>
                <Button type="button" onClick={handleNext} disabled={!isStepCompleted(3)}>
                  Next: Review & Confirm →
                </Button>
              </div>
            </div>
          </CollapsibleSection>

          {/* Step 4: Review & Confirm */}
          <CollapsibleSection
            title="Review & Confirm"
            isOpen={openSections[4]}
            onToggle={() => toggleSection(4)}
            summary="Review all information before generating label"
            stepNumber={4}
            isCompleted={false}
            canOpen={canOpenStep(4)}
          >
            {loading && (
              <div className="mb-6 bg-blue-50 border-l-4 border-blue-500 text-blue-700 px-4 py-3 rounded-r-lg">
                <div className="flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <div>
                    <p className="font-medium">Generating your shipping label...</p>
                    <p className="text-sm mt-1">Please wait while we create your label. You cannot edit information during this process.</p>
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    From Address
                  </h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p className="font-medium">{formData.from_name}</p>
                    <p>{formData.from_street1}</p>
                    {formData.from_street2 && <p>{formData.from_street2}</p>}
                    <p>{formData.from_city}, {formData.from_state} {formData.from_zip}</p>
                  </div>
                </Card>
                <Card className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    To Address
                  </h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p className="font-medium">{formData.to_name}</p>
                    <p>{formData.to_street1}</p>
                    {formData.to_street2 && <p>{formData.to_street2}</p>}
                    <p>{formData.to_city}, {formData.to_state} {formData.to_zip}</p>
                  </div>
                </Card>
              </div>
              <Card className="p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Package Details
                </h4>
                <div className="text-sm text-gray-700 space-y-1">
                  <p><span className="font-medium">Weight:</span> {formData.weight_oz} oz</p>
                  {(formData.length_in || formData.width_in || formData.height_in) && (
                    <p>
                      <span className="font-medium">Dimensions:</span>{' '}
                      {formData.length_in && `L: ${formData.length_in}"`}
                      {formData.width_in && ` × W: ${formData.width_in}"`}
                      {formData.height_in && ` × H: ${formData.height_in}"`}
                    </p>
                  )}
                </div>
              </Card>
              <div className="flex justify-between pt-4">
                <div className="flex space-x-2">
                  <Button type="button" variant="secondary" onClick={() => {
                    setOpenSections({ 1: false, 2: false, 3: true, 4: false })
                    setCurrentStep(3)
                  }} disabled={loading}>
                    ← Back to Package Details
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => {
                    // Allow editing any previous step
                    setOpenSections({ 1: true, 2: false, 3: false, 4: false })
                    setCurrentStep(1)
                  }} disabled={loading}>
                    Edit From Address
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => {
                    setOpenSections({ 1: false, 2: true, 3: false, 4: false })
                    setCurrentStep(2)
                  }} disabled={loading}>
                    Edit To Address
                  </Button>
                </div>
                <Button type="submit" disabled={loading} size="lg" className="min-w-[160px]">
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Generate Label
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CollapsibleSection>
        </form>
      </Card>
    </div>
  )
}
