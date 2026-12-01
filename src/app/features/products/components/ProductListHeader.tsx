import { useState } from 'react'
import { Button, Input, useDisclosure } from '@heroui/react'
import { Download, FileSpreadsheet, Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import ImportProductsModal from './modals/ImportProductsModal'
import { exportAllProductsToExcel } from '../utils/exportProductsExcel'

interface ProductListHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  onCreate: () => void
}

export default function ProductListHeader({
  search,
  onSearchChange,
  onCreate,
}: ProductListHeaderProps) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const count = await exportAllProductsToExcel()
      toast.success(`Backup descargado: ${count} productos`)
    } catch {
      toast.error('No se pudo generar el backup de productos')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Móvil: "Nuevo producto" arriba, ancho completo (acción principal);
          luego búsqueda y las dos acciones de Excel en una fila. */}
      <Button
        color="primary"
        startContent={<Plus size={18} />}
        onPress={onCreate}
        className="order-1 h-11 w-full font-medium lg:order-3 lg:h-10 lg:w-auto"
      >
        Nuevo producto
      </Button>
      <Input
        placeholder="Buscar producto..."
        value={search}
        onValueChange={onSearchChange}
        startContent={<Search size={16} className="text-text-muted" />}
        classNames={{ inputWrapper: 'bg-surface border-border' }}
        className="order-2 w-full lg:order-1 lg:max-w-xs"
      />
      <div className="order-3 grid grid-cols-2 gap-2 lg:order-2 lg:ml-auto lg:flex">
        <Button
          variant="flat"
          startContent={<Download size={16} />}
          onPress={handleExport}
          isLoading={isExporting}
          className="h-10"
          title="Descarga un Excel con TODOS los productos (activos e inactivos) y todos sus campos"
        >
          Exportar
          <span className="hidden sm:inline">Excel</span>
        </Button>
        <Button
          variant="flat"
          startContent={<FileSpreadsheet size={16} />}
          onPress={onOpen}
          className="h-10"
        >
          Importar
          <span className="hidden sm:inline">Excel</span>
        </Button>
      </div>

      <ImportProductsModal isOpen={isOpen} onOpenChange={onOpenChange} />
    </div>
  )
}
