const { validarProducto } = require('../src/validaciones');

describe('validarProducto', () => {
  test('acepta un producto correcto', () => {
    // Arrange (preparar)
    const producto = { nombre: 'Sombrero', precio: 45 };
    // Act (ejecutar)
    const errores = validarProducto(producto);
    // Assert (verificar)
    expect(errores).toEqual([]);
  });

  test('rechaza precio negativo', () => {
    const errores = validarProducto({ nombre: 'Sombrero', precio: -5 });
    expect(errores).toHaveLength(1);
  });

  test('rechaza nombre menor a 3 caracteres', () => {
    const errores = validarProducto({ nombre: 'Ab', precio: 10 });
    expect(errores).toHaveLength(1);
  });
});
