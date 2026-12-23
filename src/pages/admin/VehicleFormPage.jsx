import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { FiArrowLeft, FiImage, FiPlus, FiX } from 'react-icons/fi'
import { supabase } from '../../lib/supabase'
import { choicesFor, normalizeKey } from '../../lib/vehicles'
import { PageLoading } from '../../components/Layout'
import SEO from '../../components/SEO'
import './VehicleFormPage.css'

const COMMON_FEATURES = [
  'Aire acondicionado',
  'Cámara de reversa',
  'Sunroof',
  'Asientos en piel',
  'Bluetooth',
  'Navegación GPS',
  'Sensores de parqueo',
  'Control crucero',
]

const MAX_IMAGE_MB = 10

// Supabase Storage rechaza claves con espacios, acentos o caracteres especiales
const sanitizeFileName = (name) => {
  const dot = name.lastIndexOf('.')
  const rawBase = dot > 0 ? name.slice(0, dot) : name
  const rawExt = dot > 0 ? name.slice(dot + 1) : 'jpg'
  const clean = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const base = clean(rawBase).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'imagen'
  const ext = clean(rawExt).replace(/[^a-z0-9]/g, '') || 'jpg'
  return `${base}.${ext}`
}

const initialFormData = {
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  price_usd: '',
  condition: 'usado',
  status: 'disponible',
  mileage: '',
  fuel_type: 'gasolina',
  transmission: 'automatica',
  engine: '',
  body_type: 'sedan',
  color: '',
  interior_color: '',
  doors: 4,
  description: '',
  features: [],
  vehicle_history: '',
  inspection_notes: '',
  featured: false,
  vin: '',
  location: 'Santo Domingo, RD',
  instagram_url: ''
}

/**
 * Valor guardado -> valor del <select>. Los registros antiguos dicen
 * "Automática" o "SUV"; sin esto el campo saldría en blanco y al guardar se
 * perdería el dato.
 */
const choiceValue = (field, value) => {
  const key = normalizeKey(value)
  return choicesFor(field).some((o) => o.value === key) ? key : initialFormData[field]
}

function TextField({ label, hint, required, ...input }) {
  return (
    <div className="field">
      <label htmlFor={input.name}>
        {label}
        {!required && <span className="field__optional"> (opcional)</span>}
      </label>
      <input id={input.name} className="input" type="text" required={required} {...input} />
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  )
}

function ChoiceField({ label, name, value, onChange }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} className="select" value={value} onChange={onChange}>
        {choicesFor(name).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function AreaField({ label, name, value, onChange, rows = 3 }) {
  return (
    <div className="field form__wide">
      <label htmlFor={name}>{label}<span className="field__optional"> (opcional)</span></label>
      <textarea id={name} name={name} className="input" rows={rows} value={value} onChange={onChange} />
    </div>
  )
}

function ImageTile({ src, label, isPrimary, onPrimary, onRemove }) {
  return (
    <li className={isPrimary ? 'is-primary' : ''}>
      <img src={src} alt={label} />
      <label>
        <input type="radio" name="primary-image" checked={isPrimary} onChange={onPrimary} />
        Principal
      </label>
      <button type="button" onClick={onRemove} aria-label={`Quitar ${label.toLowerCase()}`}>
        <FiX aria-hidden="true" />
      </button>
    </li>
  )
}

const VehicleFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEditing = Boolean(id)
  const maxYear = new Date().getFullYear() + 1

  const [formData, setFormData] = useState(initialFormData)
  const [featureInput, setFeatureInput] = useState('')
  const [pageLoading, setPageLoading] = useState(isEditing)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)

  // Image state
  const [existingImages, setExistingImages] = useState([]) // from DB
  const [newImageFiles, setNewImageFiles] = useState([]) // File objects to upload
  const [newImagePreviews, setNewImagePreviews] = useState([]) // preview URLs
  const [primaryImageIndex, setPrimaryImageIndex] = useState(-1)
  const [primaryType, setPrimaryType] = useState('existing') // 'existing' or 'new'
  const [removedExistingImages, setRemovedExistingImages] = useState([])
  const [imagesError, setImagesError] = useState('')

  // Si la creación ya pasó pero fallaron subidas, el reintento debe actualizar (no duplicar)
  const createdVehicleIdRef = useRef(null)

  // Image URL import state
  const [imageUrl, setImageUrl] = useState('')
  const [imageUrlLoading, setImageUrlLoading] = useState(false)
  const [imageUrlError, setImageUrlError] = useState('')

  // Fetch existing vehicle data for editing
  useEffect(() => {
    if (!isEditing) return

    const fetchVehicle = async () => {
      setPageLoading(true)
      try {
        const { data: vehicle, error: vehicleError } = await supabase
          .from('vehicles')
          .select('*')
          .eq('id', id)
          .single()

        if (vehicleError) throw vehicleError

        if (vehicle) {
          setFormData({
            brand: vehicle.brand || '',
            model: vehicle.model || '',
            year: vehicle.year || new Date().getFullYear(),
            price_usd: vehicle.price_usd || '',
            condition: choiceValue('condition', vehicle.condition),
            status: choiceValue('status', vehicle.status),
            mileage: vehicle.mileage || '',
            fuel_type: choiceValue('fuel_type', vehicle.fuel_type),
            transmission: choiceValue('transmission', vehicle.transmission),
            engine: vehicle.engine || '',
            body_type: choiceValue('body_type', vehicle.body_type),
            color: vehicle.color || '',
            interior_color: vehicle.interior_color || '',
            doors: vehicle.doors || 4,
            description: vehicle.description || '',
            features: vehicle.features || [],
            vehicle_history: vehicle.vehicle_history || '',
            inspection_notes: vehicle.inspection_notes || '',
            featured: vehicle.featured || false,
            vin: vehicle.vin || '',
            location: vehicle.location || 'Santo Domingo, RD',
            instagram_url: vehicle.instagram_url || ''
          })

          // Fetch images
          const { data: images } = await supabase
            .from('vehicle_images')
            .select('*')
            .eq('vehicle_id', id)
            .order('display_order', { ascending: true })

          if (images && images.length > 0) {
            setExistingImages(images)
            const primaryIdx = images.findIndex((img) => img.is_primary)
            if (primaryIdx !== -1) {
              setPrimaryImageIndex(primaryIdx)
              setPrimaryType('existing')
            }
          }
        }
      } catch (err) {
        console.error('Error fetching vehicle:', err)
        setLoadError('No pudimos cargar el vehículo. Puede que ya se haya eliminado o que el enlace esté incompleto.')
      } finally {
        setPageLoading(false)
      }
    }

    fetchVehicle()
  }, [id, isEditing])

  // Form field change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Features management
  const handleAddFeature = () => {
    const trimmed = featureInput.trim()
    if (!trimmed) return
    if (formData.features.includes(trimmed)) {
      setFeatureInput('')
      return
    }
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, trimmed]
    }))
    setFeatureInput('')
  }

  const handleFeatureKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddFeature()
    }
  }

  const handleRemoveFeature = (feature) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((f) => f !== feature)
    }))
  }

  const handleAddCommonFeature = (feature) => {
    if (formData.features.includes(feature)) return
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, feature]
    }))
  }

  // Image handling
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    e.target.value = ''
    if (files.length === 0) return

    const limit = MAX_IMAGE_MB * 1024 * 1024
    const accepted = files.filter((f) => f.size <= limit)
    const rejected = files.length - accepted.length
    setImagesError(
      rejected > 0
        ? rejected === 1
          ? `1 imagen supera el límite de ${MAX_IMAGE_MB} MB y no se agregó.`
          : `${rejected} imágenes superan el límite de ${MAX_IMAGE_MB} MB y no se agregaron.`
        : ''
    )
    if (accepted.length === 0) return

    const hadNoImages = existingImages.length === 0 && newImageFiles.length === 0
    setNewImageFiles((prev) => [...prev, ...accepted])
    setNewImagePreviews((prev) => [...prev, ...accepted.map((file) => URL.createObjectURL(file))])

    if (hadNoImages && primaryImageIndex === -1) {
      setPrimaryImageIndex(0)
      setPrimaryType('new')
    }
  }

  const handleRemoveNewImage = (index) => {
    URL.revokeObjectURL(newImagePreviews[index])
    const remaining = newImageFiles.length - 1
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index))
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index))

    if (primaryType === 'new' && primaryImageIndex === index) {
      // Se borró la primaria: promover la primera restante
      if (existingImages.length > 0) {
        setPrimaryType('existing')
        setPrimaryImageIndex(0)
      } else if (remaining > 0) {
        setPrimaryType('new')
        setPrimaryImageIndex(0)
      } else {
        setPrimaryImageIndex(-1)
      }
    } else if (primaryType === 'new' && primaryImageIndex > index) {
      setPrimaryImageIndex((prev) => prev - 1)
    }
  }

  const handleRemoveExistingImage = (index) => {
    const image = existingImages[index]
    const remaining = existingImages.length - 1
    setRemovedExistingImages((prev) => [...prev, image])
    setExistingImages((prev) => prev.filter((_, i) => i !== index))

    if (primaryType === 'existing' && primaryImageIndex === index) {
      // Se borró la primaria: promover la primera restante
      if (remaining > 0) {
        setPrimaryImageIndex(0)
      } else if (newImageFiles.length > 0) {
        setPrimaryType('new')
        setPrimaryImageIndex(0)
      } else {
        setPrimaryImageIndex(-1)
      }
    } else if (primaryType === 'existing' && primaryImageIndex > index) {
      setPrimaryImageIndex((prev) => prev - 1)
    }
  }

  const handleSetPrimary = (type, index) => {
    setPrimaryType(type)
    setPrimaryImageIndex(index)
  }

  // Import image from URL
  const handleImportFromUrl = async () => {
    const url = imageUrl.trim()
    if (!url) return

    // Basic URL validation
    try {
      new URL(url)
    } catch {
      setImageUrlError('Escribe la dirección completa de la imagen, por ejemplo https://ejemplo.com/foto.jpg.')
      return
    }

    setImageUrlLoading(true)
    setImageUrlError('')

    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error al descargar la imagen (${response.status})`)
      }

      const contentType = response.headers.get('content-type') || ''
      if (!contentType.startsWith('image/')) {
        throw new Error('La URL no apunta a una imagen válida.')
      }

      const blob = await response.blob()
      if (blob.size > MAX_IMAGE_MB * 1024 * 1024) {
        throw new Error(`La imagen supera el límite de ${MAX_IMAGE_MB} MB.`)
      }
      const extension = contentType.split('/')[1]?.split(';')[0] || 'jpg'
      const fileName = `imported-${Date.now()}.${extension}`
      const file = new File([blob], fileName, { type: blob.type })

      const hadNoImages = existingImages.length === 0 && newImageFiles.length === 0
      setNewImageFiles((prev) => [...prev, file])

      const previewUrl = URL.createObjectURL(blob)
      setNewImagePreviews((prev) => [...prev, previewUrl])

      if (hadNoImages && primaryImageIndex === -1) {
        setPrimaryImageIndex(0)
        setPrimaryType('new')
      }

      setImageUrl('')
      setImageUrlError('')
    } catch (err) {
      console.error('Error importing image from URL:', err)
      if (err instanceof TypeError) {
        // fetch cross-origin bloqueado por CORS en la mayoría de los hosts de imágenes
        setImageUrlError('Ese sitio no permite descargar la imagen. Guárdala en tu dispositivo y súbela como archivo.')
      } else {
        setImageUrlError(err.message || 'No se importó la imagen. Revisa la dirección e inténtalo de nuevo.')
      }
    } finally {
      setImageUrlLoading(false)
    }
  }

  // Form validation
  const validateForm = () => {
    if (!formData.brand.trim()) return 'Escribe la marca.'
    if (!formData.model.trim()) return 'Escribe el modelo.'
    if (!formData.year) return 'Escribe el año.'
    const year = parseInt(formData.year, 10)
    if (Number.isNaN(year) || year < 1990 || year > maxYear) {
      return `El año debe estar entre 1990 y ${maxYear}.`
    }
    if (!formData.price_usd) return 'Escribe el precio en dólares.'
    const instagramUrl = formData.instagram_url.trim()
    if (instagramUrl) {
      try {
        const parsed = new URL(instagramUrl)
        if (parsed.protocol !== 'https:') throw new Error()
      } catch {
        return 'El enlace de Instagram debe empezar con https://.'
      }
    }
    return null
  }

  // Upload images to Supabase Storage
  const uploadImages = async (vehicleId) => {
    const uploaded = []
    const failedIndices = []

    for (let i = 0; i < newImageFiles.length; i++) {
      const file = newImageFiles[i]
      setUploadProgress({ current: i + 1, total: newImageFiles.length })
      const path = `${vehicleId}/${Date.now()}-${i}-${sanitizeFileName(file.name)}`

      const { error: uploadError } = await supabase.storage
        .from('vehicle-images')
        .upload(path, file)

      if (uploadError) {
        console.error('Upload error:', uploadError)
        failedIndices.push(i)
        continue
      }

      const { data: { publicUrl } } = supabase.storage
        .from('vehicle-images')
        .getPublicUrl(path)

      uploaded.push({ originalIndex: i, image_url: publicUrl })
    }

    setUploadProgress(null)
    return { uploaded, failedIndices }
  }

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)

    try {
      const vehicleData = {
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        year: parseInt(formData.year),
        price_usd: parseFloat(formData.price_usd),
        condition: formData.condition,
        status: formData.status,
        mileage: formData.mileage ? parseInt(formData.mileage) : null,
        fuel_type: formData.fuel_type,
        transmission: formData.transmission,
        engine: formData.engine.trim() || null,
        body_type: formData.body_type,
        color: formData.color.trim() || null,
        interior_color: formData.interior_color.trim() || null,
        doors: parseInt(formData.doors),
        description: formData.description.trim() || null,
        features: formData.features.length > 0 ? formData.features : null,
        vehicle_history: formData.vehicle_history.trim() || null,
        inspection_notes: formData.inspection_notes.trim() || null,
        featured: formData.featured,
        vin: formData.vin.trim() || null,
        location: formData.location.trim() || null,
        instagram_url: formData.instagram_url.trim() || null
      }

      let vehicleId = id || createdVehicleIdRef.current

      if (vehicleId) {
        // .select().single() hace que un update de cero filas (id inexistente) falle en vez de "guardar" en silencio
        const { error: updateError } = await supabase
          .from('vehicles')
          .update(vehicleData)
          .eq('id', vehicleId)
          .select('id')
          .single()

        if (updateError) throw updateError
      } else {
        const { data: newVehicle, error: insertError } = await supabase
          .from('vehicles')
          .insert(vehicleData)
          .select('id')
          .single()

        if (insertError) throw insertError
        vehicleId = newVehicle.id
        createdVehicleIdRef.current = vehicleId
      }

      // Handle removed existing images
      for (const img of removedExistingImages) {
        const urlParts = img.image_url.split('/vehicle-images/')
        if (urlParts.length > 1) {
          await supabase.storage.from('vehicle-images').remove([urlParts[1]])
        }

        const { error: deleteError } = await supabase
          .from('vehicle_images')
          .delete()
          .eq('id', img.id)

        if (deleteError) throw deleteError
      }

      const totalToUpload = newImageFiles.length
      const { uploaded, failedIndices } = totalToUpload > 0
        ? await uploadImages(vehicleId)
        : { uploaded: [], failedIndices: [] }

      // Reconciliar la primaria: exactamente una entre las imágenes que sobreviven
      let finalPrimary = null
      if (primaryType === 'existing' && existingImages[primaryImageIndex]) {
        finalPrimary = { type: 'existing', id: existingImages[primaryImageIndex].id }
      } else if (primaryType === 'new' && uploaded.some((u) => u.originalIndex === primaryImageIndex)) {
        finalPrimary = { type: 'new', originalIndex: primaryImageIndex }
      }
      if (!finalPrimary) {
        if (existingImages.length > 0) {
          finalPrimary = { type: 'existing', id: existingImages[0].id }
        } else if (uploaded.length > 0) {
          finalPrimary = { type: 'new', originalIndex: uploaded[0].originalIndex }
        }
      }

      // Renumerar las imágenes que quedan para que el orden de galería sea estable
      for (let i = 0; i < existingImages.length; i++) {
        const img = existingImages[i]
        const isPrimary = finalPrimary?.type === 'existing' && finalPrimary.id === img.id
        if (img.display_order !== i || Boolean(img.is_primary) !== isPrimary) {
          const { error: reorderError } = await supabase
            .from('vehicle_images')
            .update({ display_order: i, is_primary: isPrimary })
            .eq('id', img.id)

          if (reorderError) throw reorderError
        }
      }

      let insertedRows = []
      if (uploaded.length > 0) {
        const records = uploaded.map((u, j) => ({
          vehicle_id: vehicleId,
          image_url: u.image_url,
          display_order: existingImages.length + j,
          is_primary: finalPrimary?.type === 'new' && finalPrimary.originalIndex === u.originalIndex
        }))

        const { data: inserted, error: imgInsertError } = await supabase
          .from('vehicle_images')
          .insert(records)
          .select()

        if (imgInsertError) throw imgInsertError
        insertedRows = inserted || []
      }

      if (failedIndices.length > 0) {
        // Quedarse en la página: lo subido pasa a "existente" y solo los fallidos quedan para reintentar
        uploaded.forEach((u) => URL.revokeObjectURL(newImagePreviews[u.originalIndex]))
        const survivors = existingImages.map((img, i) => ({
          ...img,
          display_order: i,
          is_primary: finalPrimary?.type === 'existing' && finalPrimary.id === img.id
        }))
        const merged = [...survivors, ...insertedRows]
        setExistingImages(merged)
        setRemovedExistingImages([])
        setNewImageFiles((prev) => prev.filter((_, i) => failedIndices.includes(i)))
        setNewImagePreviews((prev) => prev.filter((_, i) => failedIndices.includes(i)))
        const primaryIdx = merged.findIndex((img) => img.is_primary)
        setPrimaryType('existing')
        setPrimaryImageIndex(primaryIdx)
        setError(`${failedIndices.length} de ${totalToUpload} imágenes no se pudieron subir. Revisa tu conexión y vuelve a guardar.`)
        return
      }

      queryClient.invalidateQueries()
      navigate('/admin')
    } catch (err) {
      console.error('Error saving vehicle:', err)
      setError('No se guardó el vehículo. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setSubmitting(false)
      setUploadProgress(null)
    }
  }

  // Cleanup preview URLs on unmount
  const previewsRef = useRef([])
  useEffect(() => {
    previewsRef.current = newImagePreviews
  }, [newImagePreviews])
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const title = isEditing ? 'Editar vehículo' : 'Nuevo vehículo'
  const field = (name) => ({ name, value: formData[name], onChange: handleChange })
  const back = (
    <Link to="/admin" className="text-link">
      <FiArrowLeft aria-hidden="true" />
      Inventario
    </Link>
  )

  if (pageLoading) return <PageLoading label="Cargando vehículo…" />

  if (loadError) {
    return (
      <div className="page container form">
        <SEO title={title} noIndex />
        {back}
        <h1>{title}</h1>
        <p className="notice notice--error" role="alert">{loadError}</p>
      </div>
    )
  }

  return (
    <div className="page container form">
      <SEO title={title} noIndex />
      {back}
      <h1>{title}</h1>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Datos principales</legend>
          <TextField label="Marca" placeholder="Toyota" required {...field('brand')} />
          <TextField label="Modelo" placeholder="Corolla LE" required {...field('model')} />
          <TextField label="Año" type="number" inputMode="numeric" min="1990" max={maxYear} required {...field('year')} />
          <TextField label="Precio (US$)" type="number" inputMode="numeric" min="1" step="1" required {...field('price_usd')} />
          <ChoiceField label="Condición" {...field('condition')} />
          <ChoiceField label="Estado" {...field('status')} />
          <label className="form__check form__wide">
            <input type="checkbox" name="featured" checked={formData.featured} onChange={handleChange} />
            Mostrar en la portada
          </label>
        </fieldset>

        <fieldset>
          <legend>Fotos</legend>
          <div className="form__wide form__images">
            <div className="form__drop">
              <FiImage aria-hidden="true" />
              <p><strong>Elige las fotos</strong> o arrástralas aquí</p>
              <p className="field__hint">Hasta {MAX_IMAGE_MB} MB cada una. Horizontales se ven mejor.</p>
              <input type="file" accept="image/*" multiple onChange={handleImageSelect} aria-label="Elegir fotos" />
            </div>
            {imagesError && <p className="notice notice--error" role="alert">{imagesError}</p>}

            {(existingImages.length > 0 || newImagePreviews.length > 0) && (
              <ul className="form__tiles">
                {existingImages.map((img, index) => (
                  <ImageTile
                    key={img.id}
                    src={img.image_url}
                    label={`Foto ${index + 1}`}
                    isPrimary={primaryType === 'existing' && primaryImageIndex === index}
                    onPrimary={() => handleSetPrimary('existing', index)}
                    onRemove={() => handleRemoveExistingImage(index)}
                  />
                ))}
                {newImagePreviews.map((previewUrl, index) => (
                  <ImageTile
                    key={previewUrl}
                    src={previewUrl}
                    label={`Foto nueva ${index + 1}`}
                    isPrimary={primaryType === 'new' && primaryImageIndex === index}
                    onPrimary={() => handleSetPrimary('new', index)}
                    onRemove={() => handleRemoveNewImage(index)}
                  />
                ))}
              </ul>
            )}

            <div className="field">
              <label htmlFor="image-url">Importar una foto desde un enlace</label>
              <div className="form__inline">
                <input
                  id="image-url"
                  className="input"
                  type="url"
                  value={imageUrl}
                  placeholder="https://ejemplo.com/foto.jpg"
                  onChange={(e) => {
                    setImageUrl(e.target.value)
                    setImageUrlError('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return
                    e.preventDefault()
                    handleImportFromUrl()
                  }}
                />
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={handleImportFromUrl}
                  disabled={imageUrlLoading || submitting || !imageUrl.trim()}
                >
                  {imageUrlLoading ? 'Importando…' : 'Importar'}
                </button>
              </div>
              {imageUrlError && <p className="field__error" role="alert">{imageUrlError}</p>}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Especificaciones</legend>
          <ChoiceField label="Tipo" {...field('body_type')} />
          <TextField label="Kilometraje" type="number" inputMode="numeric" min="0" {...field('mileage')} />
          <ChoiceField label="Combustible" {...field('fuel_type')} />
          <ChoiceField label="Transmisión" {...field('transmission')} />
          <TextField label="Motor" placeholder="3.5L V6" {...field('engine')} />
          <TextField label="Puertas" type="number" inputMode="numeric" min="2" max="6" required {...field('doors')} />
          <TextField label="Color exterior" {...field('color')} />
          <TextField label="Color interior" {...field('interior_color')} />
          <TextField label="VIN" {...field('vin')} />
          <TextField label="Ubicación" {...field('location')} />
        </fieldset>

        <fieldset>
          <legend>Descripción y equipamiento</legend>
          <AreaField label="Descripción" rows={4} {...field('description')} />
          <div className="field form__wide">
            <label htmlFor="feature-input">Equipamiento<span className="field__optional"> (opcional)</span></label>
            <div className="form__inline">
              <input
                id="feature-input"
                className="input"
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={handleFeatureKeyDown}
              />
              <button type="button" className="btn btn--outline" onClick={handleAddFeature}>Agregar</button>
            </div>
            {formData.features.length > 0 && (
              <ul className="form__tags" aria-label="Equipamiento agregado">
                {formData.features.map((feature) => (
                  <li key={feature}>
                    <button type="button" className="is-added" onClick={() => handleRemoveFeature(feature)}>
                      {feature}
                      <FiX aria-hidden="true" />
                      <span className="sr-only"> (quitar)</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <ul className="form__tags" aria-label="Sugerencias de equipamiento">
              {COMMON_FEATURES.filter((f) => !formData.features.includes(f)).map((feature) => (
                <li key={feature}>
                  <button type="button" onClick={() => handleAddCommonFeature(feature)}>
                    <FiPlus aria-hidden="true" />
                    {feature}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <AreaField label="Historial del vehículo" {...field('vehicle_history')} />
          <AreaField label="Notas de inspección" {...field('inspection_notes')} />
          <div className="form__wide">
            <TextField
              label="Publicación en Instagram"
              type="url"
              placeholder="https://instagram.com/p/…"
              {...field('instagram_url')}
            />
          </div>
        </fieldset>

        <div className="form__foot">
          {error && <p className="notice notice--error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {uploadProgress
              ? `Subiendo foto ${uploadProgress.current} de ${uploadProgress.total}…`
              : submitting
                ? 'Guardando…'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Publicar vehículo'}
          </button>
          <Link to="/admin" className="btn btn--outline">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}

export default VehicleFormPage
