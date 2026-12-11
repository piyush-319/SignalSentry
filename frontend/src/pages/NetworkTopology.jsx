import { useEffect, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Router,
  Server,
  Monitor,
  Network,
  Globe,
  Cable,
  RefreshCw,
  Trash2,
  AlertCircle,
} from 'lucide-react'

import '@xyflow/react/dist/style.css'
import DashboardLayout from '@/components/layout/DashboardLayout'
import {
  getTopology,
  saveNodePosition,
  createTopologyConnection,
  deleteTopologyConnection,
} from '@/services/topologyService'

function DeviceNode({ data, selected }) {
  const type = (data.device_type || '').toLowerCase()
  const Icon = type.includes('router')
    ? Router
    : type.includes('switch')
      ? Network
      : type.includes('server')
        ? Server
        : type.includes('public') || type.includes('target')
          ? Globe
          : Monitor

  const online = data.status === 'online'

  return (
    <div className={`min-w-52 rounded-xl border bg-white shadow-lg transition ${selected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'}`}>
      <Handle type="target" position={Position.Top} className="!h-3 !w-3 !border-2 !border-white !bg-blue-500" />
      <div className="flex items-center gap-3 p-3">
        <div className={`rounded-lg p-2 ${online ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
          <Icon size={21} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-800">{data.name}</div>
          <div className="truncate text-xs text-slate-500">{data.device_type || 'Device'}</div>
        </div>
        <span className={`h-2.5 w-2.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-red-500'}`} />
      </div>
      <div className="border-t border-slate-100 px-3 py-2">
        <div className="truncate text-xs text-slate-500">{data.ip_address || data.hostname || 'No address'}</div>
        <div className="mt-1 flex items-center justify-between gap-3 text-xs">
          <span className={online ? 'font-medium text-emerald-600' : 'font-medium text-red-600'}>
            {online ? 'Online' : data.status === 'offline' ? 'Offline' : 'Unknown'}
          </span>
          <span className="text-slate-600">
            {data.latency_ms != null ? `${Number(data.latency_ms).toFixed(1)} ms` : 'No latency'}
          </span>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!h-3 !w-3 !border-2 !border-white !bg-blue-500" />
    </div>
  )
}

const nodeTypes = { deviceNode: DeviceNode }

function NetworkTopology() {
  const queryClient = useQueryClient()
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedConnection, setSelectedConnection] = useState(null)
  const [actionError, setActionError] = useState('')

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['topology'],
    queryFn: getTopology,
    refetchInterval: 15000,
    staleTime: 10000,
  })

  useEffect(() => {
    if (!data) return

    // Refresh server data while retaining saved device positions.
    setNodes(data.nodes.map((device, index) => ({
      id: String(device.id),
      type: 'deviceNode',
      position: device.position || {
        x: 100 + (index % 3) * 310,
        y: 90 + Math.floor(index / 3) * 230,
      },
      data: {
        ...device,
        status: device.is_enabled ? device.status : 'offline',
      },
    })))

    setEdges(data.connections.map((connection) => ({
      id: String(connection.id),
      source: String(connection.source_device_id),
      target: String(connection.target_device_id),
      label: connection.label || connection.connection_type,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#64748b', strokeWidth: 2 },
      labelStyle: { fill: '#475569', fontWeight: 600, fontSize: 11 },
    })))
  }, [data, setNodes, setEdges])

  const positionMutation = useMutation({
    mutationFn: ({ id, position }) => saveNodePosition(id, position),
    onError: () => setActionError('Could not save device position.'),
  })

  const connectMutation = useMutation({
    mutationFn: createTopologyConnection,
    onSuccess: () => {
      setActionError('')
      queryClient.invalidateQueries({ queryKey: ['topology'] })
    },
    onError: (error) => {
      setActionError(error.response?.data?.detail || 'Could not create connection.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTopologyConnection,
    onSuccess: () => {
      setSelectedConnection(null)
      setActionError('')
      queryClient.invalidateQueries({ queryKey: ['topology'] })
    },
    onError: () => setActionError('Could not delete connection.'),
  })

  const handleConnect = (connection) => {
    if (connection.source === connection.target) return
    connectMutation.mutate({
      source_device_id: Number(connection.source),
      target_device_id: Number(connection.target),
      connection_type: 'ethernet',
    })
  }

  const handleNodeDragStop = (_, node) => {
    positionMutation.mutate({
      id: Number(node.id),
      position: { x: node.position.x, y: node.position.y },
    })
  }

  const onlineCount = data?.nodes.filter((node) => node.status === 'online' && node.is_enabled).length || 0
  const offlineCount = (data?.nodes.length || 0) - onlineCount

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Network Topology</h1>
            <p className="mt-1 text-sm text-slate-500">
              Visualize devices and manage network connections.
            </p>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-sm text-slate-500">Total Devices</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{data?.nodes.length || 0}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-sm text-slate-500">Online</div>
            <div className="mt-1 text-2xl font-bold text-emerald-600">{onlineCount}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-sm text-slate-500">Offline / Unknown</div>
            <div className="mt-1 text-2xl font-bold text-red-600">{offlineCount}</div>
          </div>
        </div>

        {actionError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={17} />
            {actionError}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Topology Canvas</h2>
              <p className="text-xs text-slate-500">Drag devices to reposition. Connect nodes by dragging between their handles.</p>
            </div>
            {selectedConnection && (
              <button
                onClick={() => deleteMutation.mutate(Number(selectedConnection))}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={14} /> Delete selected link
              </button>
            )}
          </div>

          <div className="h-[620px] w-full">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading topology...</div>
            ) : isError ? (
              <div className="flex h-full items-center justify-center text-sm text-red-600">Unable to load network topology. Check backend connection.</div>
            ) : !nodes.length ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <Network size={34} className="text-slate-300" />
                <p className="font-semibold text-slate-700">No devices available</p>
                <p className="text-sm text-slate-500">Add devices from Network Devices to see them here.</p>
              </div>
            ) : (
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={handleConnect}
                onNodeDragStop={handleNodeDragStop}
                onEdgeClick={(_, edge) => setSelectedConnection(edge.id)}
                onPaneClick={() => setSelectedConnection(null)}
                fitView
                fitViewOptions={{ padding: 0.25 }}
                deleteKeyCode={null}
                minZoom={0.2}
                maxZoom={1.8}
                className="bg-slate-50"
              >
                <Background color="#cbd5e1" gap={20} size={1} />
                <Controls />
                <MiniMap
                  nodeColor={(node) => node.data?.status === 'online' ? '#10b981' : '#ef4444'}
                  maskColor="rgba(241,245,249,0.65)"
                />
              </ReactFlow>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Online</span>
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /> Offline / Unknown</span>
            <span className="ml-auto flex items-center gap-1"><Cable size={14} /> {edges.length} connections</span>
            {positionMutation.isPending && <span>Saving position...</span>}
            {connectMutation.isPending && <span>Creating connection...</span>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default NetworkTopology
