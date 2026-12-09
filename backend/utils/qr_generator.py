
import qrcode
import os


def generate_book_qr(book_copy_id: str):

    qr_folder = "qr_codes"

    os.makedirs(qr_folder, exist_ok=True)

    qr_data = f"SMARTLIB360:BOOK_COPY:{book_copy_id}"

    qr = qrcode.QRCode(
        version=1,
        box_size=10,
        border=4
    )

    qr.add_data(qr_data)
    qr.make(fit=True)

    image = qr.make_image(
        fill_color="black",
        back_color="white"
    )

    file_path = os.path.join(
        qr_folder,
        f"{book_copy_id}.png"
    )

    image.save(file_path)

    return file_path
