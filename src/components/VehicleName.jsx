import { Fragment } from 'react'
import { vehicleName } from '../lib/vehicles'

/**
 * Nombre del carro para títulos. Si no cabe en una línea, se corta entre
 * palabras: nunca por un guion ni dejando un número solo ("Model 3", "G 63").
 */
export default function VehicleName({ vehicle, year = false }) {
  const name = year ? `${vehicleName(vehicle)} ${vehicle.year}` : vehicleName(vehicle)
  return name.split(/\s+(?!\d)/).map((words, i) => (
    <Fragment key={i}>{i > 0 && ' '}<span className="nowrap">{words}</span></Fragment>
  ))
}
