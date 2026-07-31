export interface AnoLetivo {
  id: string;
  ano: number;
}

export interface AnoLetivoRepository {
  create(ano: number): Promise<AnoLetivo>;
  findByAno(ano: number): Promise<AnoLetivo | null>;
  findById(id: string): Promise<AnoLetivo | null>;
  list(): Promise<AnoLetivo[]>;
}
