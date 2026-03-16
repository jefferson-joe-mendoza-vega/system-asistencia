// modules/horario/horario.controller.js
import { HorarioService } from './horario.service.js'
import { ok }             from '../../common/utils/response.js'

export class HorarioController {
  constructor(db) { this.svc = new HorarioService(db) }

  // Turnos
  async listarTurnos(req)                          { return ok(await this.svc.listarTurnos()) }
  async obtenerTurno(req, { params })               { return ok(await this.svc.obtenerTurno(params.id)) }
  async crearTurno(req)                             { return ok(await this.svc.crearTurno(await req.json()), 201) }
  async actualizarTurno(req, { params })            { return ok(await this.svc.actualizarTurno(params.id, await req.json())) }
  async eliminarTurno(req, { params })              { await this.svc.eliminarTurno(params.id); return ok({ message: 'Turno eliminado' }) }

  // Horarios empleado
  async horariosPorEmpleado(req, { params })        { return ok(await this.svc.horariosPorEmpleado(params.empleado_id)) }
  async asignarHorario(req)                         { return ok(await this.svc.asignarHorario(await req.json()), 201) }
  async actualizarHorario(req, { params })          { return ok(await this.svc.actualizarHorario(params.id, await req.json())) }
  async eliminarHorario(req, { params })            { await this.svc.eliminarHorario(params.id); return ok({ message: 'Horario eliminado' }) }
  async horariosPorFecha(req) {
    const url = new URL(req.url)
    return ok(await this.svc.horariosPorFecha(url.searchParams.get('desde'), url.searchParams.get('hasta')))
  }

  // Pausas
  async pausasDeTurno(req, { params })              { return ok(await this.svc.pausasDeTurno(params.turno_id)) }
  async crearPausa(req)                             { return ok(await this.svc.crearPausa(await req.json()), 201) }
  async eliminarPausa(req, { params })              { await this.svc.eliminarPausa(params.id); return ok({ message: 'Pausa eliminada' }) }
}
