// Stage 2: "Who am I trading with?" — verifiable trust that changes by country (hypothesis P5).
import { useState } from 'react'
import { countryName, useStore, type Country } from '../store'
import { Icon, Row, Segmented, SimTag, TopBar } from '../ui'

// Mock data, clearly labelled: the real values come from the company's official information.
const ENTITIES: Record<Country, { entity: string; regulator: string; funds: string; registry: string; registryUrl: string }> = {
  cl: {
    entity: 'Brújula Corredores SpA (simulado)',
    regulator: 'CMF · Comisión para el Mercado Financiero',
    funds: 'Cuenta bancaria separada de la empresa, en un banco chileno',
    registry: 'Ver el registro de entidades de la CMF',
    registryUrl: 'https://www.cmfchile.cl',
  },
  mx: {
    entity: 'Brújula México (simulado)',
    regulator: 'CNBV · Comisión Nacional Bancaria y de Valores',
    funds: 'Cuenta separada de la empresa',
    registry: 'Ver el padrón de entidades de la CNBV',
    registryUrl: 'https://www.gob.mx/cnbv',
  },
  pe: {
    entity: 'Brújula Perú (simulado)',
    regulator: 'SMV · Superintendencia del Mercado de Valores',
    funds: 'Cuenta separada de la empresa',
    registry: 'Ver el registro público de la SMV',
    registryUrl: 'https://www.smv.gob.pe',
  },
  uy: {
    entity: 'Brújula Uruguay (simulado)',
    regulator: 'BCU · Banco Central del Uruguay',
    funds: 'Cuenta separada de la empresa',
    registry: 'Ver el registro del BCU',
    registryUrl: 'https://www.bcu.gub.uy',
  },
}

export function Trust() {
  const { state } = useStore()
  const [country, setCountry] = useState<Country>(state.country)
  const e = ENTITIES[country]
  return (
    <div className="screen">
      <TopBar title="¿Con quién opero?" action={<SimTag />} />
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
        <a className="trust-link" href={e.registryUrl} target="_blank" rel="noreferrer">
          <Icon name="shield" size={18} />
          <span>{e.registry}</span>
          <Icon name="external" size={16} />
        </a>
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
        <p className="fineprint">Entidad ficticia para el prototipo: se reemplaza por la información oficial de la empresa. El enlace lleva al sitio real del regulador.</p>
      </div>
    </div>
  )
}
