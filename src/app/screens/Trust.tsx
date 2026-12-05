// Stage 2: "Who am I trading with?" — verifiable trust that changes by country (hypothesis P5).
import { useState } from 'react'
import { countryName, useStore, type Country } from '../store'
import { Row, Segmented, TopBar } from '../ui'

// Example data: the real values come from the company's official information after the kickoff.
const ENTITIES: Record<Country, { entity: string; regulator: string; funds: string }> = {
  cl: {
    entity: 'Entidad local en Chile',
    regulator: 'CMF · autorización en trámite',
    funds: 'Cuenta bancaria separada de la empresa, en un banco chileno',
  },
  mx: {
    entity: 'Entidad del grupo para México',
    regulator: 'CNBV · por confirmar',
    funds: 'Cuenta separada de la empresa',
  },
  pe: {
    entity: 'Entidad del grupo para Perú',
    regulator: 'SMV · por confirmar',
    funds: 'Cuenta separada de la empresa',
  },
  uy: {
    entity: 'Entidad del grupo para Uruguay',
    regulator: 'BCU · por confirmar',
    funds: 'Cuenta separada de la empresa',
  },
}

export function Trust() {
  const { state } = useStore()
  const [country, setCountry] = useState<Country>(state.country)
  const e = ENTITIES[country]
  return (
    <div className="screen">
      <TopBar title="¿Con quién opero?" />
      <div className="screen-pad stack-lg">
        <div className="stack-sm">
          <h2 className="title">Quién te atiende, quién la regula y dónde está tu plata</h2>
          <p className="body-muted">Lo que necesitas saber antes de depositar, en un solo lugar y según tu país.</p>
        </div>
        <Segmented
          label="País"
          value={country}
          onChange={setCountry}
          options={(['cl', 'mx', 'pe', 'uy'] as Country[]).map((c) => ({ value: c, label: countryName(c) }))}
        />
        <div className="quote">
          <Row label="Entidad que te atiende" value={e.entity} />
          <Row label="Regulador" value={e.regulator} />
          <Row label="Dónde está tu plata" value={e.funds} />
        </div>
        <div className="card stack-sm">
          <span className="card-title">Cómo se ejecuta tu orden</span>
          <p>
            Cuando la empresa es tu contraparte, gana si tú pierdes. Te lo decimos claro y te damos herramientas para no perder más de lo que defines: stop
            loss obligatorio, alertas de margen y un diario de tus hábitos.
          </p>
        </div>
        <div className="card stack-sm">
          <span className="card-title">Retiros</span>
          <p>Ves cada retiro por etapas, con su hora. La meta pública es que la gran mayoría llegue en menos de 4 horas.</p>
        </div>
        <p className="fineprint">Datos de ejemplo para el prototipo: se completan con la información oficial de la empresa.</p>
      </div>
    </div>
  )
}
