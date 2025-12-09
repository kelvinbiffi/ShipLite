import { useState } from 'react'
import { useSavedAddresses, useCreateSavedAddress, useUpdateSavedAddress, useDeleteSavedAddress } from '../hooks/useSavedAddresses'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Select from '../components/Select'

export default function SavedAddressesPage() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [formType, setFormType] = useState('from')
  const [formData, setFormData] = useState({
    type: 'from',
    name: '',
    street1: '',
    street2: '',
    city: '',
    state: '',
    zip: '',
    label: '',
  })
  const [formErrors, setFormErrors] = useState({})

  // React Query hooks
  const { data: addressesData, isLoading: loading, error } = useSavedAddresses()
  const addresses = addressesData || { from: [], to: [], all: [] }
  const createAddressMutation = useCreateSavedAddress()
  const updateAddressMutation = useUpdateSavedAddress()
  const deleteAddressMutation = useDeleteSavedAddress()
  const submitting = createAddressMutation.isPending || updateAddressMutation.isPending

  const handleEdit = (address) => {
    setEditingAddressId(address.id)
    setFormType(address.type)
    setFormData({
      type: address.type,
      name: address.name,
      street1: address.street1,
      street2: address.street2 || '',
      city: address.city,
      state: address.state,
      zip: address.zip,
      label: address.label || '',
    })
    setFormErrors({})
    setShowAddForm(false)
  }

  const handleCancelEdit = () => {
    setEditingAddressId(null)
    setFormData({
      type: 'from',
      name: '',
      street1: '',
      street2: '',
      city: '',
      state: '',
      zip: '',
      label: '',
    })
    setFormErrors({})
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return
    }

    deleteAddressMutation.mutate(id, {
      onError: (error) => {
        alert('Failed to delete address')
        console.error('Error deleting address:', error)
      },
    })
  }

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const handleFormTypeChange = (type) => {
    setFormType(type)
    setFormData(prev => ({ ...prev, type }))
  }

  const handleSubmitAddress = async (e) => {
    e.preventDefault()
    setFormErrors({})

    const payload = {
      ...formData,
      type: formType,
      state: formData.state.toUpperCase(),
      zip: formData.zip.replace(/\D/g, '').slice(0, 5),
    }

    if (editingAddressId) {
      // Update existing address
      updateAddressMutation.mutate(
        { id: editingAddressId, data: payload },
        {
          onSuccess: () => {
            handleCancelEdit()
            // Force refetch to ensure UI updates immediately
            // The hook already invalidates, but we ensure it here too
          },
          onError: (error) => {
            if (error.response?.status === 422) {
              const errorData = error.response.data.errors || {}
              setFormErrors(errorData)
            } else {
              setFormErrors({ general: error.response?.data?.message || 'Failed to update address. Please try again.' })
            }
          },
        }
      )
    } else {
      // Create new address
      createAddressMutation.mutate(payload, {
        onSuccess: () => {
          setShowAddForm(false)
          setFormData({
            type: 'from',
            name: '',
            street1: '',
            street2: '',
            city: '',
            state: '',
            zip: '',
            label: '',
          })
          setFormErrors({})
        },
        onError: (error) => {
          if (error.response?.status === 422) {
            const errorData = error.response.data.errors || {}
            setFormErrors(errorData)
          } else {
            setFormErrors({ general: error.response?.data?.message || 'Failed to create address. Please try again.' })
          }
        },
      })
    }
  }

  const handleCancelForm = () => {
    setShowAddForm(false)
    handleCancelEdit()
  }

  const AddressList = ({ type, addresses: addrList }) => (
    <div>
      <div className="flex items-center space-x-2 mb-4">
        <div className={`w-1 h-6 rounded ${type === 'From' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
        <h3 className="text-lg font-semibold text-gray-900 capitalize">
          {type} Addresses
        </h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
          {addrList.length}
        </span>
      </div>
      {addrList.length === 0 ? (
        <Card className="p-6">
          <div className="text-center py-4">
            <p className="text-gray-500 text-sm">No {type.toLowerCase()} addresses saved yet.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {addrList.map((address) => (
            <Card key={address.id} className="hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  {address.label && (
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="font-semibold text-gray-900">{address.label}</span>
                      <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        Label
                      </span>
                    </div>
                  )}
                  <div className="text-sm text-gray-700 space-y-1.5">
                    <p className="font-medium text-gray-900">{address.name}</p>
                    <p className="text-gray-600">
                      {address.street1}
                      {address.street2 && `, ${address.street2}`}
                    </p>
                    <p className="text-gray-600">
                      {address.city}, {address.state} {address.zip}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleEdit(address)}
                    disabled={deleteAddressMutation.isPending || editingAddressId === address.id}
                  >
                    <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(address.id)}
                    disabled={deleteAddressMutation.isPending || editingAddressId === address.id}
                  >
                    <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  if (loading) {
    return (
      <div className="px-4 sm:px-0">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-500">Loading addresses...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-4 sm:px-0">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600">Failed to load saved addresses</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">My Saved Addresses</h2>
          <p className="text-gray-600">
            Manage your saved addresses for quick access when creating shipping labels.
          </p>
        </div>
        {!showAddForm && (
          <Button onClick={() => setShowAddForm(true)} size="lg">
            <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Address
          </Button>
        )}
      </div>

      {(showAddForm || editingAddressId) && (
        <Card className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingAddressId ? 'Edit Address' : 'Add New Address'}
            </h3>
            <Button variant="ghost" size="sm" onClick={editingAddressId ? handleCancelEdit : handleCancelForm}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>

          {formErrors.general && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg">
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="font-medium">{formErrors.general}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitAddress}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address Type</label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => handleFormTypeChange('from')}
                  disabled={submitting}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formType === 'from'
                      ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                  } ${submitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span>From Address</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleFormTypeChange('to')}
                  disabled={submitting}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formType === 'to'
                      ? 'border-green-500 bg-green-50 text-green-700 font-medium'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                  } ${submitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>To Address</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Label (optional)"
                placeholder="e.g., Home, Office, Customer"
                disabled={submitting}
                value={formData.label}
                onChange={(e) => handleFormChange('label', e.target.value)}
                error={formErrors.label?.[0]}
              />
              <Input
                label="Name"
                required
                disabled={submitting}
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                error={formErrors.name?.[0]}
              />
              <Input
                label="Street Address"
                required
                disabled={submitting}
                value={formData.street1}
                onChange={(e) => handleFormChange('street1', e.target.value)}
                error={formErrors.street1?.[0]}
              />
              <Input
                label="Street Address 2 (optional)"
                disabled={submitting}
                value={formData.street2}
                onChange={(e) => handleFormChange('street2', e.target.value)}
                error={formErrors.street2?.[0]}
              />
              <Input
                label="City"
                required
                disabled={submitting}
                value={formData.city}
                onChange={(e) => handleFormChange('city', e.target.value)}
                error={formErrors.city?.[0]}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="State (2 letters)"
                  required
                  maxLength={2}
                  placeholder="CA"
                  disabled={submitting}
                  value={formData.state}
                  onChange={(e) => handleFormChange('state', e.target.value.toUpperCase())}
                  error={formErrors.state?.[0]}
                />
                <Input
                  label="ZIP Code (5 digits)"
                  required
                  maxLength={5}
                  pattern="[0-9]{5}"
                  disabled={submitting}
                  value={formData.zip}
                  onChange={(e) => handleFormChange('zip', e.target.value.replace(/\D/g, '').slice(0, 5))}
                  error={formErrors.zip?.[0]}
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end space-x-3">
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancelForm}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} size="lg" className="min-w-[140px]">
                {submitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {editingAddressId ? 'Updating...' : 'Saving...'}
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {editingAddressId ? 'Update Address' : 'Save Address'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AddressList type="From" addresses={addresses.from} />
        <AddressList type="To" addresses={addresses.to} />
      </div>

      {!showAddForm && addresses.from.length === 0 && addresses.to.length === 0 && (
        <Card className="mt-8">
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-gray-900 font-medium mb-2">No saved addresses yet</p>
            <p className="text-sm text-gray-600 mb-4">
              Add your first address to get started. You can also save addresses when creating shipping labels.
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Your First Address
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

