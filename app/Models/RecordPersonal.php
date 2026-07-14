<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RecordPersonal extends Model
{
    protected $table = 'records_personales';
    protected $fillable = ['alumno_id', 'juego_id', 'tipo_record', 'valor'];
}