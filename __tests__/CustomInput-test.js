import { render, screen, fireEvent } from '@testing-library/react-native';
import CustomInput from '../src/components/CustomInput';

describe('<CustomInput />', () => {
  test('menampilkan pesan error di bawah kolom', async () => {
    await render(<CustomInput placeholder="Email" error="Format email tidak valid" />);
    expect(screen.getByText('Format email tidak valid')).toBeTruthy();
  });

  test('tanpa error tidak ada pesan', async () => {
    await render(<CustomInput placeholder="Email" />);
    expect(screen.queryByText('Format email tidak valid')).toBeNull();
  });

  test('mengirim teks yang diketik lewat onChangeText', async () => {
    const onChangeText = jest.fn();
    await render(<CustomInput placeholder="Cari" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Cari'), 'kopi');
    expect(onChangeText).toHaveBeenCalledWith('kopi');
  });
});
